import { Router } from 'express';
import ProductController from './product.controller.js';
import { validate } from '../../middleware/validate.js';
import { createProductSchema, updateProductSchema } from './product.validation.js';
import { checkPermission } from '../../middleware/auth.middleware.js';

const router = Router();

// Public storefront products (no auth required)
router.get('/products/get-all-public-products', ProductController.getPublicProducts);

// Create product
router.post('/products/create-product', checkPermission('product:create'), validate(createProductSchema), ProductController.createProduct);

// Get all products
router.get('/products/get-all-products', checkPermission('product:get'), ProductController.getAllProducts);

// Get product by id
router.get('/products/:id/get-product-detail', checkPermission('product:get'), ProductController.getProductById);

// Update product
router.patch('/products/:id/update-product', checkPermission('product:update'), validate(updateProductSchema), ProductController.updateProduct);

// Delete product
router.delete('/products/:id/delete-product', checkPermission('product:delete'), ProductController.deleteProduct);

export default router;
