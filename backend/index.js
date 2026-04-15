import cookieParser from "cookie-parser";
import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import adminRoutes from "./routes/admin.routes.js";
import authRoutes from "./routes/auth.routes.js";
import orderRoutes from "./routes/order.routes.js";
import restaurantRoutes from "./routes/restaurant.routes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const FRONTEND_ORIGIN = process.env.FRONTEND_URL || "http://localhost:5173";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendDistPath = path.resolve(__dirname, "../frontend/dist");
const frontendIndexPath = path.join(frontendDistPath, "index.html");
const hasBuiltFrontend = fs.existsSync(frontendIndexPath);

if (!hasBuiltFrontend) {
  app.use(
    cors({
      origin: FRONTEND_ORIGIN,
      credentials: true,
    }),
  );
}

app.use(express.json());
app.use(cookieParser());

app.get("/api/health", (_req, res) => {
  res.status(200).json({ status: "ok", service: "quickbite-backend" });
});

app.use("/api/auth", authRoutes);
app.use("/api/restaurants", restaurantRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/admin", adminRoutes);

if (hasBuiltFrontend) {
  app.use(express.static(frontendDistPath));

  app.use((req, res, next) => {
    if (req.path.startsWith("/api")) {
      return next();
    }

    if (req.method !== "GET" && req.method !== "HEAD") {
      return next();
    }

    return res.sendFile(frontendIndexPath);
  });
}

app.use("/api", (_req, res) => {
  res.status(404).json({ message: "Route not found." });
});

if (!hasBuiltFrontend) {
  app.get("/", (_req, res) => {
    res.status(200).json({
      message: "QuickBite Backend is running.",
      frontendUrl: FRONTEND_ORIGIN,
      apiHealth: `http://localhost:${PORT}/api/health`,
    });
  });
}

app.listen(PORT, () => {
  console.log(`QuickBite is running at http://localhost:${PORT}`);
});
