import Product from '../models/product.js';
import fs from 'fs/promises';

// Lazy load cloudinary only when needed for image uploads
let cloudinary = null;
const getCloudinary = async () => {
    if (!cloudinary) {
        try {
            const cloudinaryModule = await import('../config/cloudinary.js');
            cloudinary = cloudinaryModule.default;
        } catch (error) {
            console.log('Cloudinary not available:', error.message);
            return null;
        }
    }
    return cloudinary;
};

// Create product
export const createProduct = async (req, res) => {
    try {
        const { name, description, price, category, features, stock, specifications } = req.body;
        
        // Validate that exactly 4 images are uploaded
        if (!req.files || req.files.length !== 4) {
            return res.status(400).json({
                success: false,
                message: 'Exactly 4 images are required for product creation'
            });
        }
        
        let uploadedImages = [];
        if (req.files && req.files.length > 0) {
            const cloudinaryInstance = await getCloudinary();
            if (cloudinaryInstance) {
                try {
                    for (const file of req.files) {
                        const result = await cloudinaryInstance.uploader.upload(file.path, {
                            folder: 'robotics_products'
                        });
                        uploadedImages.push({
                            url: result.secure_url,
                            public_id: result.public_id
                        });
                        await fs.unlink(file.path);
                    }
                } catch (error) {
                    console.log('Cloudinary upload error:', error.message);
                    // Fallback to local storage
                    for (const file of req.files) {
                        uploadedImages.push({
                            url: `/uploads/${file.filename}`,
                            public_id: null
                        });
                    }
                }
            } else {
                // Use local file paths if cloudinary not available
                for (const file of req.files) {
                    uploadedImages.push({
                        url: `/uploads/${file.filename}`,
                        public_id: null
                    });
                }
            }
        }

        const featureArray = Array.isArray(features) ? features : features?.split(',').map(f => f.trim()) || [];
        const specs = typeof specifications === 'string' ? JSON.parse(specifications) : specifications || {};

        const product = await Product.create({
            name: name,
            description: description,
            price: Number(price),
            category: category,
            images: uploadedImages,
            features: featureArray,
            stock: Number(stock) || 0,
            specifications: specs
        });

        res.status(201).json({
            success: true,
            message: 'Product created successfully',
            data: product
        });
    } catch (error) {
        console.log('Error creating product:', error);
        res.status(400).json({
            success: false,
            message: 'Failed to create product',
            error: error.message
        });
    }
};

// Get all products
export const getAllProducts = async (req, res) => {
    try {
        const products = await Product.find().sort({ createdAt: -1 });
        
        res.status(200).json({
            success: true,
            message: 'Products fetched successfully',
            count: products.length,
            data: products
        });
    } catch (error) {
        console.log('Error fetching products:', error);
        res.status(400).json({
            success: false,
            message: 'Failed to fetch products',
            error: error.message
        });
    }
};

// Get single product
export const getProductById = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        
        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }
        
        res.status(200).json({
            success: true,
            message: 'Product fetched successfully',
            data: product
        });
    } catch (error) {
        console.log('Error fetching product:', error);
        res.status(400).json({
            success: false,
            message: 'Failed to fetch product',
            error: error.message
        });
    }
};

// Update product
export const updateProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        
        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        const updates = { ...req.body };
        
        if (req.files && req.files.length > 0) {
            let newImages = [];
            const cloudinaryInstance = await getCloudinary();
            
            if (cloudinaryInstance) {
                try {
                    for (const file of req.files) {
                        const result = await cloudinaryInstance.uploader.upload(file.path, {
                            folder: 'robotics_products'
                        });
                        newImages.push({
                            url: result.secure_url,
                            public_id: result.public_id
                        });
                        await fs.unlink(file.path);
                    }
                    
                    if (req.body.keepOldImages === 'true') {
                        updates.images = [...product.images, ...newImages];
                    } else {
                        // Only delete from cloudinary if public_id exists
                        for (const image of product.images) {
                            if (image.public_id) {
                                try {
                                    await cloudinaryInstance.uploader.destroy(image.public_id);
                                } catch (err) {
                                    console.log('Error deleting image from cloudinary:', err.message);
                                }
                            }
                        }
                        updates.images = newImages;
                    }
                } catch (error) {
                    console.log('Cloudinary upload error:', error.message);
                    // Fallback to local storage
                    for (const file of req.files) {
                        newImages.push({
                            url: `/uploads/${file.filename}`,
                            public_id: null
                        });
                    }
                    updates.images = req.body.keepOldImages === 'true' 
                        ? [...product.images, ...newImages] 
                        : newImages;
                }
            } else {
                // Use local storage if cloudinary not available
                for (const file of req.files) {
                    newImages.push({
                        url: `/uploads/${file.filename}`,
                        public_id: null
                    });
                }
                updates.images = req.body.keepOldImages === 'true' 
                    ? [...product.images, ...newImages] 
                    : newImages;
            }
        }

        if (updates.specifications && typeof updates.specifications === 'string') {
            updates.specifications = JSON.parse(updates.specifications);
        }
        
        const updatedProduct = await Product.findByIdAndUpdate(
            req.params.id,
            updates,
            { new: true, runValidators: true }
        );

        res.status(200).json({
            success: true,
            message: 'Product updated successfully',
            data: updatedProduct
        });
    } catch (error) {
        console.log('Error updating product:', error);
        res.status(400).json({
            success: false,
            message: 'Failed to update product',
            error: error.message
        });
    }
};

// Delete product
export const deleteProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        
        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        if (product.images.length > 0) {
            const cloudinaryInstance = await getCloudinary();
            if (cloudinaryInstance) {
                for (const image of product.images) {
                    if (image.public_id) {
                        try {
                            await cloudinaryInstance.uploader.destroy(image.public_id);
                        } catch (err) {
                            console.log('Error deleting image from cloudinary:', err.message);
                        }
                    }
                }
            }
        }

        await Product.findByIdAndDelete(req.params.id);
        
        res.status(200).json({
            success: true,
            message: 'Product deleted successfully'
        });
    } catch (error) {
        console.log('Error deleting product:', error);
        res.status(400).json({
            success: false,
            message: 'Failed to delete product',
            error: error.message
        });
    }
};