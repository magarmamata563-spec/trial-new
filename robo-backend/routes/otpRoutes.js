import express from "express";
import { sendOtp } from "../middleware/sendOtp.js";
import { verifyOtp } from "../controllers/verifyOTPController.js";

const router = express.Router();

// Send OTP to an email address
router.post("/send-otp", sendOtp);

// Verify OTP for different contexts (SIGNUP, RESET_PASSWORD, NEW_DEVICE_LOGIN)
router.post("/verify-otp", verifyOtp);

export default router;
