import Otp from "../models/otp.js";
import { sendMail } from "../services/sendMail.js"; // email sender function
import { generateOtp } from "../utils/generator.js";

/**
 * Helper to generate & persist OTP for an email and send it via email.
 * Can be reused from controllers without needing Express req/res.
 */
export const sendOtpForEmail = async (email) => {
    const emailExist = await Otp.findOne({ email });
    const otp = String(generateOtp()).trim(); // Ensure it's a string
    const expireMinutes = process.env.OTP_EXPIRE_MINUTES || 5;
    const expiryTime = new Date(Date.now() + expireMinutes * 60 * 1000);

    if (emailExist) {
        await Otp.findOneAndUpdate(
            { email },
            { otp, isUsed: false, expiresAt: expiryTime },
            { new: true }
        );
    } else {
        await Otp.create({
            email,
            otp,
            isUsed: false,
            expiresAt: expiryTime,
        });
    }

    console.log(`OTP sent to ${email}: ${otp}`); // Debug log
    await sendMail(otp, email);
};

/**
 * Express handler to send OTP to a given email.
 * Body: { email }
 */
export const sendOtp = async (req, res, next) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ message: "Email is required" });
        }

        await sendOtpForEmail(email);

        return res.status(200).json({
            message: "Verification mail sent successfully",
        });
    } catch (error) {
        console.error(error);
        return res
            .status(500)
            .json({ message: "Something went wrong while sending email." });
    }
};
