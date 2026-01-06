import { v2 as cloudinary } from 'cloudinary';

// Use environment variables if available, otherwise use fallback values for development
// This allows the server to start even without .env file
const cloudName = process.env.CLOUDINARY_CLOUD_NAME || 'dal9lszpg';
const apiKey = process.env.CLOUDINARY_API_KEY || '233567135364896';
const apiSecret = process.env.CLOUDINARY_API_SECRET || 'B0YmezpxS3whcQjhyK7i5OCjQ58';

// Configure cloudinary with fallback values (no error thrown)
cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret
});

export default cloudinary;