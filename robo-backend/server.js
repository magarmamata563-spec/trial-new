import express from 'express'
import connectdb from './config/db.js';
import authroutes from './routes/authroutes.js'
import otpRoutes from './routes/otpRoutes.js'
import productRoutes from './routes/productRoutes.js'
import adminProductRoutes from './routes/adminProductRoutes.js'
import orderRoutes from './routes/orderRoutes.js'
import seedAdmin from './AdminSeed.js';
import { configDotenv } from 'dotenv';
import cors from 'cors';
import mongoose from 'mongoose';



const app = express();
configDotenv()

app.use(express.json());

// Connect to database
connectdb();

// Enable CORS for frontend requests
app.use(cors());

// Seed admin user when database connection is established
mongoose.connection.once("open", () => {
    console.log("Database connected, seeding admin...");
    seedAdmin();
});




import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';


// dotenv.config();

// Get current directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Create uploads directory (needed for multer temporary storage)
const uploadsDir = join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}


app.use(express.urlencoded({ extended: true }));
app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true
}));

// Serve uploaded files
app.use('/uploads', express.static(uploadsDir));


// API Routes
app.get('/', (req, res) => {
    res.send('🤖 Robotics Store API is running');
});

app.use("/auth", authroutes);
app.use("/otp", otpRoutes);
app.use('/products', productRoutes);
app.use('/admin/products', adminProductRoutes);
app.use('/orders', orderRoutes);

// Debug: Log all registered routes
console.log('Registered routes:');
console.log('  POST /admin/products - Create product');
console.log('  GET /admin/products - Get all products');
console.log('  GET /admin/products/:id - Get single product');
console.log('  PUT /admin/products/:id - Update product');
console.log('  DELETE /admin/products/:id - Delete product');

// 404 handler (must be after all routes)
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `Route ${req.originalUrl} not found`
    });
});

// Error handling
app.use((err, req, res, next) => {
    console.log('Error:', err.message);
    res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: err.message
    });
});







app.listen(5000, () => {
    console.log("Server running on port 5000")
})

