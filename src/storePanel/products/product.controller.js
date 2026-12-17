import productService from './product.service.js';
import { getAuthContext } from '../../middleware/contextStore.js';
import logger from '../../utils/logger.js';

class ProductController {
    async createProduct(req, res) {
        try {
            const authUser = getAuthContext(req);
            const vendor_id = authUser?.vendor_id || req.body.vendor_id;

            if (!vendor_id) {
                return res.status(400).json({
                    success: false,
                    message: 'vendor_id is required to create a product',
                });
            }

            const product = await productService.createProduct({ ...req.body, vendor_id });
            return res.status(201).json({
                success: true,
                message: 'Product created successfully',
                data: product,
            });
        } catch (error) {
            logger.error(`ProductController >>>> createProduct >>>> Failed: ${error.message}`);
            return res.status(500).json({
                success: false,
                message: error.message || 'Failed to create product',
            });
        }
    }

    async getAllProducts(req, res) {
        try {
            const authUser = getAuthContext(req);
            const { page, limit, search } = req.query;
            const vendor_id = authUser?.vendor_id || req.query.vendor_id;

            const result = await productService.getAllProducts({ page, limit, search, vendor_id });
            return res.status(200).json({
                success: true,
                message: 'Products retrieved successfully',
                data: result.products,
                pagination: result.pagination,
            });
        } catch (error) {
            logger.error(`ProductController >>>> getAllProducts >>>> Failed: ${error.message}`);
            return res.status(500).json({
                success: false,
                message: error.message || 'Failed to retrieve products',
            });
        }
    }

    async getProductById(req, res) {
        try {
            const { id } = req.params;
            const product = await productService.getProductById(id);
            return res.status(200).json({
                success: true,
                message: 'Product retrieved successfully',
                data: product,
            });
        } catch (error) {
            logger.error(`ProductController >>>> getProductById >>>> Failed: ${error.message}`);
            if (error.message.includes('not found')) {
                return res.status(404).json({ success: false, message: error.message });
            }
            return res.status(500).json({
                success: false,
                message: error.message || 'Failed to retrieve product',
            });
        }
    }

    async updateProduct(req, res) {
        try {
            const { id } = req.params;
            const product = await productService.updateProduct(id, req.body);
            return res.status(200).json({
                success: true,
                message: 'Product updated successfully',
                data: product,
            });
        } catch (error) {
            logger.error(`ProductController >>>> updateProduct >>>> Failed: ${error.message}`);
            if (error.message.includes('not found')) {
                return res.status(404).json({ success: false, message: error.message });
            }
            return res.status(500).json({
                success: false,
                message: error.message || 'Failed to update product',
            });
        }
    }

    async deleteProduct(req, res) {
        try {
            const { id } = req.params;
            const deleted = await productService.deleteProduct(id);
            return res.status(200).json({
                success: true,
                message: 'Product deleted successfully',
                data: deleted,
            });
        } catch (error) {
            logger.error(`ProductController >>>> deleteProduct >>>> Failed: ${error.message}`);
            if (error.message.includes('not found')) {
                return res.status(404).json({ success: false, message: error.message });
            }
            return res.status(500).json({
                success: false,
                message: error.message || 'Failed to delete product',
            });
        }
    }

    async getPublicProducts(req, res) {
        try {
            const { page, limit, search, category } = req.query;
            const result = await productService.getPublicProducts({ page, limit, search, category });
            return res.status(200).json({
                success: true,
                message: 'Public products retrieved successfully',
                data: result.products,
                pagination: result.pagination,
            });
        } catch (error) {
            logger.error(`ProductController >>>> getPublicProducts >>>> Failed: ${error.message}`);
            return res.status(500).json({
                success: false,
                message: error.message || 'Failed to retrieve public products',
            });
        }
    }
}

const productController = new ProductController();
export default productController;
