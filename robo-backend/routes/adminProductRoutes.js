import express from 'express';
import {
    createProduct,
    getAllProducts,
    getProductById,
    updateProduct,
    deleteProduct
} from '../controllers/productController.js';
import upload from '../middleware/upload.js';
import { isLoggedIn } from '../middleware/isLoggedIn.js';
import { isAdmin } from '../middleware/isAdmin.js';

const router = express.Router();

// All admin product routes require authentication and admin role
// IMPORTANT: Specific routes must come before parameterized routes

// POST /admin/products - Create product with images (exactly 4 images required)
router.post('/', isLoggedIn, isAdmin, upload.array('images', 4), createProduct);

// GET /admin/products - Get all products (admin view) - Must come before /:id
router.get('/', isLoggedIn, isAdmin, getAllProducts);

// GET /admin/products/:id - Get single product (must come after GET /)
router.get('/:id', isLoggedIn, isAdmin, getProductById);

// PUT /admin/products/:id - Update product (up to 4 images)
router.put('/:id', isLoggedIn, isAdmin, upload.array('images', 4), updateProduct);

// DELETE /admin/products/:id - Delete product
router.delete('/:id', isLoggedIn, isAdmin, deleteProduct);

export default router;

