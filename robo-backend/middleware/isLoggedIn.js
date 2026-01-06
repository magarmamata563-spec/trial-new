import jwt from 'jsonwebtoken';

import dotenv from 'dotenv';
dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || 'thisissecretpassword';

export const isLoggedIn = async (req, res, next) => {
    try {
        // Try to get token from multiple sources
        const token = req.cookies?.authToken || 
                     req.headers?.authorization?.replace('Bearer ', '') ||
                     req.headers?.authorization;

        if (!token) {
            return res.status(401).json({
                message: "Login required"
            })
        }

        const decoded = await jwt.verify(token, JWT_SECRET);
        req.user = decoded;

        next();

    } catch (error) {
        res.status(401).json({
            message: "Invalid or expired token. Please log in again.",
            error: error.message
        })
    }
}