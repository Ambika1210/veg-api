import orderRepository from './order.repository.js';
import logger from '../../utils/logger.js';

class OrderService {
    async createOrder(orderData) {
        try {
            return await orderRepository.createOrderInDb(orderData);
        } catch (error) {
            logger.error(`OrderService >>>> createOrder >>>> Error: ${error.message}`);
            throw error;
        }
    }

    async getOrderById(id) {
        try {
            const order = await orderRepository.findOrderById(id);
            if (!order) throw new Error('Order not found');
            return order;
        } catch (error) {
            logger.error(`OrderService >>>> getOrderById >>>> Error: ${error.message}`);
            throw error;
        }
    }

    async getAllOrders({ page = 1, limit = 20, vendor_id, order_status }) {
        try {
            const pageNum = Math.max(1, parseInt(page, 10) || 1);
            const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10) || 20));
            const offset = (pageNum - 1) * limitNum;

            const { orders, total } = await orderRepository.getAllOrdersFromDb({
                limit: limitNum,
                offset,
                vendor_id,
                order_status,
            });

            return {
                orders,
                pagination: {
                    total,
                    page: pageNum,
                    limit: limitNum,
                    totalPages: Math.ceil(total / limitNum),
                },
            };
        } catch (error) {
            logger.error(`OrderService >>>> getAllOrders >>>> Error: ${error.message}`);
            throw error;
        }
    }

    async updateOrderStatus(id, data) {
        try {
            const existing = await orderRepository.findOrderById(id);
            if (!existing) throw new Error('Order not found');
            return await orderRepository.updateOrderStatusInDb(id, data);
        } catch (error) {
            logger.error(`OrderService >>>> updateOrderStatus >>>> Error: ${error.message}`);
            throw error;
        }
    }
}

const orderService = new OrderService();
export default orderService;
