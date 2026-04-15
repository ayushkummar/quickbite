import express from "express";
import { getDashboard } from "../controllers/admin.controller.js";
import { requireAdmin, requireAuth } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/dashboard", requireAuth, requireAdmin, getDashboard);

export default router;
