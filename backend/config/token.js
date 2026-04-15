import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "quickbite-dev-secret";

export const signToken = (payload) =>
  jwt.sign(payload, JWT_SECRET, {
    expiresIn: "30d",
  });

export const verifyToken = (token) => jwt.verify(token, JWT_SECRET);
