import express from 'express';
import {
    createOrder,
    getUserOrders,
    getOrderById,
    updateOrderStatus,
    cancelOrder
} from '../controllers/orderController.js';
import { isLoggedIn } from '../middleware/isLoggedIn.js';
import { isAdmin } from '../middleware/isAdmin.js';

const router = express.Router();

// All order routes require authentication
// POST /orders - Create new order
router.post('/', isLoggedIn, createOrder);

// GET /orders - Get all orders for logged-in user
router.get('/', isLoggedIn, getUserOrders);

// GET /orders/:id - Get single order by ID
router.get('/:id', isLoggedIn, getOrderById);

// PUT /orders/:id/status - Update order status (admin only)
router.put('/:id/status', isLoggedIn, isAdmin, updateOrderStatus);

// DELETE /orders/:id - Cancel order
router.delete('/:id', isLoggedIn, cancelOrder);

export default router;

