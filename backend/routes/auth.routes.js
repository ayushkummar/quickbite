import express from "express";
import {
  getSession,
  googleLogin,
  login,
  logout,
  register,
  updateAddress,
} from "../controllers/auth.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/google", googleLogin);
router.post("/logout", logout);
router.get("/me", requireAuth, getSession);
router.put("/address", requireAuth, updateAddress);

export default router;
