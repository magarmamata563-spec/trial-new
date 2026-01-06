
import User from "../models/usermodel.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import { sendOtpForEmail } from "../middleware/sendOtp.js";

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-key-change-me";


// SIGNUP FUNCTION (with email OTP verification)

export const signup = async (req, res) => {
    try {
        // 1. Get data from request body
        const { fullname, email, password } = req.body;

        console.log("Signup attempt:", email);

        // 2. Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({
                message: "Email already registered"
            });
        }

        // 3. Hash the password (encrypt it)
        const hashedPassword = await bcrypt.hash(password, 10);
        console.log("Password hashed successfully");

        // 4. Create new user (unverified initially)
        const newUser = await User.create({
            fullname: fullname,
            email: email,
            password: hashedPassword,  // Save encrypted password
            isVerified: false
        });

        // 5. Send OTP for email verification
        await sendOtpForEmail(newUser.email);

        console.log("User created successfully, OTP sent for verification");

        // 6. Do NOT log the user in yet – they must verify OTP first
        return res.status(201).json({
            message: "User registered. OTP sent to your email for verification.",
            email: newUser.email
        });
    } catch (error) {
        console.log("Signup error:", error.message);
        return res.status(500).json({
            message: "Failed to create user",
            error: error.message
        });
    }
};



// LOGIN FUNCTION
export const login = async (req, res) => {
    try {
        // 1. Get email and password from request
        const { email, password } = req.body;

        console.log("Login attempt:", email);

        // 2. Find user by email
        const user = await User.findOne({ email });
        
        // If user not found
        if (!user) {
            return res.status(400).json({
                message: "Invalid email or password"
            });
        }

        // 3. Compare password with hashed password in database
        // bcrypt.compare(plain password, hashed password)
        const isPasswordValid = await bcrypt.compare(password, user.password);

        // If password doesn't match
        if (!isPasswordValid) {
            return res.status(400).json({
                message: "Invalid email or password"
            });
        }

        // 4. Generate JWT token
        const token = jwt.sign(
            { userId: user._id, email: user.email },
            JWT_SECRET,
            { expiresIn: '7d' }
        );

        console.log("Login successful");

        // 5. Send response
        res.status(200).json({
            message: "Login successful",
            token: token,
            user: {
                id: user._id,
                fullName: user.fullname,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.log("Login error:", error.message);
        res.status(500).json({
            message: "Login failed",
            error: error.message
        });
    }
};


// FORGOT PASSWORD - SEND OTP FOR PASSWORD RESET

/**
 * User forgot password endpoint
 * Sends OTP to user's email for password reset
 */
export const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ message: "Email is required" });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: "User with this email does not exist" });
        }

        // Send OTP to user's email for password reset
        await sendOtpForEmail(user.email);
        console.log("Password reset OTP sent to", email);

        return res.status(200).json({
            message: "Password reset OTP sent successfully to your email.",
            email
        });
    } catch (error) {
        console.log("Forgot password error:", error.message);
        return res.status(500).json({
            message: "Failed to process forgot password request",
            error: error.message
        });
    }
};


// RESET PASSWORD

export const resetPassword = async (req, res) => {
    try {
        const { token, newPassword } = req.body;

        if (!token || !newPassword) {
            return res.status(400).json({ message: "Token and new password are required" });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({ message: "Password must be at least 8 characters" });
        }

        let decoded;
        try {
            decoded = jwt.verify(token, JWT_SECRET);
        } catch (err) {
            return res.status(400).json({ message: "Invalid or expired reset token" });
        }

        const user = await User.findById(decoded.userId);
        if (!user) {
            return res.status(400).json({ message: "User not found" });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        user.password = hashedPassword;
        await user.save();

        return res.status(200).json({
            message: "Password reset successful. You can now log in with your new password."
        });
    } catch (error) {
        console.log("Reset password error:", error.message);
        return res.status(500).json({
            message: "Failed to reset password",
            error: error.message
        });
    }
};


// ADMIN LOGIN FUNCTION

/**
 * Admin login endpoint
 * Rules:
 * 1. Admin must exist in database
 * 2. Password must match (using bcrypt)
 * 3. Role must be exactly "ADMIN"
 * 4. Normal users (role === "USER") are denied access
 * 5. On success, returns JWT token with admin info
 */
export const adminLogin = async (req, res) => {
    try {
        // 1. Get email and password from request body
        const { email, password } = req.body;

        // Validate input
        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        console.log("Admin login attempt:", email);

        // 2. Find user by email
        const user = await User.findOne({ email });

        // If user not found, deny access
        if (!user) {
            console.log("Admin login failed: User not found for email:", email);
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // Debug: Log user role for troubleshooting
        console.log("Found user - Role:", user.role, "Email:", user.email);

        // 3. CRITICAL: Check if user is an ADMIN
        // Normal users (role === "USER") must be denied access to admin login
        if (user.role !== "ADMIN") {
            console.log("Admin login failed: User is not an admin. Role:", user.role);
            return res.status(403).json({
                message: "Access denied. Admin privileges required."
            });
        }

        // 4. Verify password using bcrypt.compare()
        // bcrypt.compare compares plain password with hashed password in database
        const isPasswordValid = await bcrypt.compare(password, user.password);

        // If password doesn't match, deny access
        if (!isPasswordValid) {
            console.log("Admin login failed: Password mismatch for email:", email);
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // 5. All checks passed - Generate JWT token for admin
        // Token contains user ID and email, signed with JWT_SECRET
        const token = jwt.sign(
            { 
                userId: user._id, 
                email: user.email,
                role: user.role  // Include role in token for authorization checks
            },
            JWT_SECRET,
            { expiresIn: '7d' }  // Token valid for 7 days
        );

        console.log("Admin login successful:", email);

        // 6. Return success response with token and admin info
        return res.status(200).json({
            message: "Admin login successful",
            token: token,
            user: {
                id: user._id,
                fullName: user.fullname,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.log("Admin login error:", error.message);
        return res.status(500).json({
            message: "Admin login failed",
            error: error.message
        });
    }
};

// ==========================================
// ADMIN FORGOT PASSWORD - SEND OTP
// ==========================================

/**
 * Admin forgot password endpoint
 * Sends OTP to admin's email for password reset
 * Only works for users with role === "ADMIN"
 */
export const adminForgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ message: "Email is required" });
        }

        // Find user by email
        const user = await User.findOne({ email });
        
        if (!user) {
            return res.status(400).json({ 
                message: "Admin with this email does not exist" 
            });
        }

        // CRITICAL: Verify user is an ADMIN
        // Only admins can use admin forgot password
        if (user.role !== "ADMIN") {
            return res.status(403).json({ 
                message: "Access denied. Admin privileges required." 
            });
        }

        // Send OTP to admin's email for password reset
        await sendOtpForEmail(user.email);
        console.log("Admin password reset OTP sent to", email);

        return res.status(200).json({
            message: "Password reset OTP sent successfully to your email.",
            email
        });
    } catch (error) {
        console.log("Admin forgot password error:", error.message);
        return res.status(500).json({
            message: "Failed to process admin forgot password request",
            error: error.message
        });
    }
};

// ==========================================
// LOGOUT FUNCTION
// ==========================================

/**
 * Logout endpoint
 * Since we're using JWT tokens (stateless), logout is primarily client-side
 * This endpoint can be used for server-side logging or token blacklisting
 * 
 * In a stateless JWT system:
 * - Client removes token from storage
 * - Server doesn't need to do anything (token will expire naturally)
 * 
 * For enhanced security, you could:
 * - Maintain a token blacklist in Redis/database
 * - Invalidate token on logout
 */
export const logout = async (req, res) => {
    try {
        // Optional: Extract token from request for logging purposes
        const token = req.headers?.authorization?.replace('Bearer ', '') || 
                     req.cookies?.authToken;

        // Optional: Add token to blacklist if you're maintaining one
        // await addTokenToBlacklist(token);

        console.log("User logged out");

        // Return success - actual logout happens on client side
        return res.status(200).json({
            message: "Logged out successfully"
        });
    } catch (error) {
        console.log("Logout error:", error.message);
        return res.status(500).json({
            message: "Logout failed",
            error: error.message
        });
    }
};
















