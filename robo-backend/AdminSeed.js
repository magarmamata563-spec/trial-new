import bcrypt from "bcryptjs";
import User from "./models/usermodel.js";

/**
 * Seeds an admin user into the database from environment variables
 * This function checks if admin already exists, and if not, creates one
 * Admin credentials are stored in .env file:
 * - ADMIN_NAME: Full name of the admin
 * - ADMIN_EMAIL: Email address for admin login
 * - ADMIN_PASSWORD: Password for admin login (will be hashed)
 * - ADMIN_ROLE: Should be "ADMIN"
 */
const seedAdmin = async () => {
    try {
        // Check if admin already exists by email (more reliable than role check)
        const existingAdmin = await User.findOne({ email: process.env.ADMIN_EMAIL });

        if (existingAdmin) {
            console.log("✔ Admin already exists in database");
            return;
        }

        // Validate that all required environment variables are present
        if (!process.env.ADMIN_NAME || !process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD || !process.env.ADMIN_ROLE) {
            console.log("⚠ Admin seeding skipped: Missing environment variables");
            return;
        }

        // Hash the admin password using bcrypt (10 rounds for security)
        const hashedPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD, 10);

        // Normalize role to uppercase to match User model enum ['ADMIN', 'USER']
        // User model only accepts uppercase 'ADMIN' or 'USER', not lowercase 'admin'
        const adminRole = (process.env.ADMIN_ROLE || 'ADMIN').toUpperCase();

        // Validate role is correct
        if (adminRole !== 'ADMIN') {
            console.log("⚠ Admin seeding skipped: ADMIN_ROLE must be 'ADMIN' (case-insensitive)");
            return;
        }

        // Create admin user with verified status (admin doesn't need email verification)
        await User.create({
            fullname: process.env.ADMIN_NAME,      // Use fullname to match User model
            email: process.env.ADMIN_EMAIL,
            password: hashedPassword,              // Store hashed password, never plain text
            role: adminRole,                      // Always "ADMIN" (uppercase) to match enum
            isVerified: true                       // Admin is pre-verified, no OTP needed
        });

        console.log("✅ Admin  successfully seeded!");
        console.log(`   Email: ${process.env.ADMIN_EMAIL}`);
    } catch (error) {
        console.log("❌ Admin seeding error:", error.message);
    }
};

export default seedAdmin;
