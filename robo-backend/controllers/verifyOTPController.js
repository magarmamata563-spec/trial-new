import Otp from "../models/otp.js";
import User from "../models/usermodel.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-key-change-me";

/**
 * Verify OTP for different flows:
 * - context: "SIGNUP"          → mark user as verified and issue token
 * - context: "RESET_PASSWORD"  → either (1) validate OTP and issue reset token, or (2) change password directly
 * - context: "NEW_DEVICE_LOGIN"→ verify new device and issue token
 *
 * Expected body:
 * {
 *   email: string,
 *   otp: string | number,
 *   context: "SIGNUP" | "RESET_PASSWORD" | "NEW_DEVICE_LOGIN",
 *   newPassword?: string // required for RESET_PASSWORD
 * }
 */
export const verifyOtp = async (req, res) => {
    try {
        const { email, otp, context, newPassword } = req.body;

        if (!email || !otp || !context) {
            return res
                .status(400)
                .json({ message: "Email, OTP and context are required" });
        }

        

        // Normalize OTP input - convert to string and trim whitespace
        const normalizedOtp = String(otp).trim();

        // Find OTP for the email (check both used and unused to provide better error messages)
        const otpRecord = await Otp.findOne({ email }).sort({ createdAt: -1 });

        if (!otpRecord) {
            return res
                .status(400)
                .json({ message: "OTP not found. Please request a new OTP." });
        }

        // Check if OTP is already used
        if (otpRecord.isUsed) {
            return res
                .status(400)
                .json({ message: "This OTP has already been used. Please request a new OTP." });
        }

        // Check if OTP expired
        if (otpRecord.expiresAt < new Date()) {
            return res
                .status(400)
                .json({ message: "OTP expired. Please request a new OTP." });
        }

        // Normalize stored OTP for comparison
        const storedOtp = String(otpRecord.otp).trim();

        // Check OTP correctness (case-insensitive comparison)
        if (storedOtp !== normalizedOtp) {
            console.log(`OTP mismatch - Stored: "${storedOtp}" (type: ${typeof storedOtp}), Received: "${normalizedOtp}" (type: ${typeof normalizedOtp})`);
            return res.status(400).json({ message: "Invalid OTP. Please check and try again." });
        }

        // Mark OTP as used
        otpRecord.isUsed = true;
        await otpRecord.save();

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: "User not found" });
        }

        const deviceId =
            req.headers["user-agent"] || req.body.deviceId || "unknown-device";

        if (context === "SIGNUP") {
            // Email verification during signup
            user.isVerified = true;
            await user.save();

            const token = jwt.sign(
                { userId: user._id, email: user.email },
                JWT_SECRET,
                { expiresIn: "7d" }
            );

            return res.status(200).json({
                message: "Email verified successfully",
                token,
                user: {
                    id: user._id,
                    fullName: user.fullname,
                    email: user.email,
                    role: user.role,
                },
            });
        }

        if (context === "RESET_PASSWORD") {
            // Two modes:
            // 1) Only OTP verification (no newPassword) → return a short-lived reset token
            // 2) OTP + newPassword → directly reset the password

            if (!newPassword) {
                // Mode 1: issue reset token for separate reset-password step
                const resetToken = jwt.sign(
                    { userId: user._id, email: user.email },
                    JWT_SECRET,
                    { expiresIn: "15m" }
                );

                return res.status(200).json({
                    message: "OTP verified. You can now reset your password.",
                    resetToken,
                });
            }

            // Mode 2: reset password in the same call
            if (newPassword.length < 8) {
                return res.status(400).json({
                    message: "Password must be at least 8 characters long",
                });
            }

            const hashedPassword = await bcrypt.hash(newPassword, 10);
            user.password = hashedPassword;
            await user.save();

            return res.status(200).json({
                message:
                    "Password reset successful. You can now log in with your new password.",
            });
        }

        if (context === "NEW_DEVICE_LOGIN") {
            // Mark this device as last used device and issue token
            user.lastLoginDevice = deviceId;
            await user.save();

            const token = jwt.sign(
                { userId: user._id, email: user.email },
                JWT_SECRET,
                { expiresIn: "7d" }
            );

            return res.status(200).json({
                message: "Login verified via OTP",
                token,
                user: {
                    id: user._id,
                    fullName: user.fullname,
                    email: user.email,
                    role: user.role,
                },
            });
        }

        return res.status(400).json({ message: "Invalid OTP context" });
    } catch (error) {
        console.error("verifyOtp error:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
};
