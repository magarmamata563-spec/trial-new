import jwt from 'jsonwebtoken';
import User from '../models/usermodel.js';
import dotenv from 'dotenv';

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-key-change-me";

/**
 * Middleware to verify if the user is an ADMIN
 * This middleware should be used AFTER isLoggedIn middleware
 * 
 * How it works:
 * 1. Extracts token from request (set by isLoggedIn middleware)
 * 2. Verifies the token
 * 3. Checks if user exists and role === "ADMIN"
 * 4. If not admin, denies access with 403 Forbidden
 * 5. If admin, allows request to proceed
 * 
 * Usage:
 * router.get("/admin-only-route", isLoggedIn, isAdmin, controllerFunction);
 */
export const isAdmin = async (req, res, next) => {
    try {
        // Get token from request (should be set by isLoggedIn middleware)
        // Try multiple sources: cookies, Authorization header, or req.user from previous middleware
        let token = req.cookies?.authToken || 
                   req.headers?.authorization?.replace('Bearer ', '') ||
                   req.user?.token;

        // If no token found, deny access
        if (!token) {
            return res.status(401).json({
                message: "Authentication required. Please log in."
            });
        }

        // Verify and decode the JWT token
        let decoded;
        try {
            decoded = jwt.verify(token, JWT_SECRET);
        } catch (err) {
            return res.status(401).json({
                message: "Invalid or expired token. Please log in again."
            });
        }

        // Find user in database using ID from token
        const user = await User.findById(decoded.userId);

        // If user doesn't exist, deny access
        if (!user) {
            return res.status(401).json({
                message: "User not found. Please log in again."
            });
        }

        // CRITICAL: Check if user role is "ADMIN"
        // Only users with role === "ADMIN" can access admin routes
        if (user.role !== "ADMIN") {
            return res.status(403).json({
                message: "Access denied. Admin privileges required."
            });
        }

        // All checks passed - user is authenticated and is an admin
        // Attach user info to request object for use in controller
        req.user = {
            id: user._id,
            email: user.email,
            role: user.role,
            fullname: user.fullname
        };

        // Proceed to the next middleware or controller
        next();

    } catch (error) {
        console.error("isAdmin middleware error:", error);
        return res.status(500).json({
            message: "Authorization check failed",
            error: error.message
        });
    }
};



