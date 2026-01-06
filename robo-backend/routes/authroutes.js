import express from "express";
import { login, signup, forgotPassword, resetPassword, adminLogin, adminForgotPassword, logout } from "../controllers/authcontroller.js";

const router = express.Router();

// Regular user routes
router.post("/signup", signup);
router.post("/login", login);
router.post("/logout", logout);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

// Admin routes - separate endpoints for admin
router.post("/admin/login", adminLogin);
router.post("/admin/forgot-password", adminForgotPassword);

export default router;
