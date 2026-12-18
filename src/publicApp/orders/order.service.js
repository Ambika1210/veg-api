import pool from '../../database/db.js';
import publicOrderRepository from './order.repository.js';
import logger from '../../utils/logger.js';

class PublicOrderService {
    async createOrder({ vendor_id, customer_id, address_id, product_id, quantity = 1, payment_method = 'COD' }) {
        const tx = await pool.connect();
        try {
            await tx.query('BEGIN');

            const product = await publicOrderRepository.getProduct(tx, product_id, vendor_id);
            if (!product) {
                throw new Error('Product not found for this store');
            }
            if (!product.is_available || Number(product.stock_quantity) < Number(quantity)) {
                throw new Error(`Insufficient stock for "${product.name}"`);
            }

            const itemPrice = Number(product.price); // in paise
            const total_amount = Math.round(itemPrice * Number(quantity));

            const order = await publicOrderRepository.insertOrder(tx, {
                vendor_id,
                customer_id,
                address_id,
                total_amount,
                payment_method,
            });

            const item = await publicOrderRepository.insertOrderItem(tx, {
                order_id: order.id,
                product_id: product.id,
                product_name: product.name,
                quantity: Number(quantity),
                price: itemPrice,
            });

            await publicOrderRepository.deductProductStock(tx, {
                product_id: product.id,
                vendor_id,
                quantity: Number(quantity),
            });

            await tx.query('COMMIT');
            return { ...order, item };
        } catch (error) {
            await tx.query('ROLLBACK');
            logger.error(`PublicOrderService >>>> createOrder >>>> Error: ${error.message}`);
            throw error;
        } finally {
            tx.release();
        }
    }

    async getMyOrders(customer_id) {
        return await publicOrderRepository.getOrdersByCustomer(customer_id);
    }
}

const publicOrderService = new PublicOrderService();
export default publicOrderService;
