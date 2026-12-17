import productRepository from './product.repository.js';
import logger from '../../utils/logger.js';

class ProductService {
    async createProduct(productData) {
        try {
            return await productRepository.createProductInDb(productData);
        } catch (error) {
            logger.error(`ProductService >>>> createProduct >>>> Error: ${error.message}`);
            throw error;
        }
    }

    async getProductById(id) {
        try {
            const product = await productRepository.findProductById(id);
            if (!product) {
                throw new Error('Product not found');
            }
            return product;
        } catch (error) {
            logger.error(`ProductService >>>> getProductById >>>> Error: ${error.message}`);
            throw error;
        }
    }

    async getAllProducts({ page = 1, limit = 10, search, vendor_id }) {
        try {
            const pageNum = Math.max(1, parseInt(page, 10) || 1);
            const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10) || 10));
            const offset = (pageNum - 1) * limitNum;

            const { products, total } = await productRepository.getAllProductsFromDb({
                limit: limitNum,
                offset,
                search,
                vendor_id,
            });

            const totalPages = Math.ceil(total / limitNum);

            return {
                products,
                pagination: {
                    total,
                    page: pageNum,
                    limit: limitNum,
                    totalPages,
                    hasNextPage: pageNum < totalPages,
                    hasPrevPage: pageNum > 1,
                },
            };
        } catch (error) {
            logger.error(`ProductService >>>> getAllProducts >>>> Error: ${error.message}`);
            throw error;
        }
    }

    async updateProduct(id, data) {
        try {
            const existing = await productRepository.findProductById(id);
            if (!existing) {
                throw new Error('Product not found');
            }
            return await productRepository.updateProductInDb(id, data);
        } catch (error) {
            logger.error(`ProductService >>>> updateProduct >>>> Error: ${error.message}`);
            throw error;
        }
    }

    async deleteProduct(id) {
        try {
            const existing = await productRepository.findProductById(id);
            if (!existing) {
                throw new Error('Product not found');
            }
            return await productRepository.deleteProductFromDb(id);
        } catch (error) {
            logger.error(`ProductService >>>> deleteProduct >>>> Error: ${error.message}`);
            throw error;
        }
    }

    async getPublicProducts({ page = 1, limit = 50, search, category }) {
        try {
            const pageNum = Math.max(1, parseInt(page, 10) || 1);
            const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10) || 50));
            const offset = (pageNum - 1) * limitNum;

            const { products, total } = await productRepository.getPublicProductsFromDb({
                limit: limitNum,
                offset,
                search,
                category,
            });

            return {
                products,
                pagination: {
                    total,
                    page: pageNum,
                    limit: limitNum,
                    totalPages: Math.ceil(total / limitNum),
                },
            };
        } catch (error) {
            logger.error(`ProductService >>>> getPublicProducts >>>> Error: ${error.message}`);
            throw error;
        }
    }
}

const productService = new ProductService();
export default productService;
