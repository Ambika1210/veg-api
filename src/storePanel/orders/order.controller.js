import orderService from './order.service.js';
import { getAuthContext } from '../../middleware/contextStore.js';
import logger from '../../utils/logger.js';

class OrderController {
    async createOrder(req, res) {
        try {
            const authUser = getAuthContext(req);
            const customer_id = authUser?.id || authUser?.userId || req.body.customer_id;

            if (!customer_id) {
                return res.status(401).json({
                    success: false,
                    message: 'Customer login is required to place an order',
                });
            }

            const order = await orderService.createOrder({ ...req.body, customer_id });
            return res.status(201).json({
                success: true,
                message: 'Order placed successfully',
                data: order,
            });
        } catch (error) {
            logger.error(`OrderController >>>> createOrder >>>> Failed: ${error.message}`);
            return res.status(500).json({
                success: false,
                message: error.message || 'Failed to place order',
            });
        }
    }

    async getAllOrders(req, res) {
        try {
            const authUser = getAuthContext(req);
            const { page, limit, order_status } = req.query;
            const vendor_id = authUser?.vendor_id || req.query.vendor_id;

            const result = await orderService.getAllOrders({ page, limit, vendor_id, order_status });
            return res.status(200).json({
                success: true,
                message: 'Orders retrieved successfully',
                data: result.orders,
                pagination: result.pagination,
            });
        } catch (error) {
            logger.error(`OrderController >>>> getAllOrders >>>> Failed: ${error.message}`);
            return res.status(500).json({
                success: false,
                message: error.message || 'Failed to retrieve orders',
            });
        }
    }

    async getOrderById(req, res) {
        try {
            const { id } = req.params;
            const order = await orderService.getOrderById(id);
            return res.status(200).json({
                success: true,
                message: 'Order retrieved successfully',
                data: order,
            });
        } catch (error) {
            logger.error(`OrderController >>>> getOrderById >>>> Failed: ${error.message}`);
            if (error.message.includes('not found')) {
                return res.status(404).json({ success: false, message: error.message });
            }
            return res.status(500).json({
                success: false,
                message: error.message || 'Failed to retrieve order',
            });
        }
    }

    async updateOrderStatus(req, res) {
        try {
            const { id } = req.params;
            const order = await orderService.updateOrderStatus(id, req.body);
            return res.status(200).json({
                success: true,
                message: 'Order status updated successfully',
                data: order,
            });
        } catch (error) {
            logger.error(`OrderController >>>> updateOrderStatus >>>> Failed: ${error.message}`);
            if (error.message.includes('not found')) {
                return res.status(404).json({ success: false, message: error.message });
            }
            return res.status(500).json({
                success: false,
                message: error.message || 'Failed to update order status',
            });
        }
    }
}

const orderController = new OrderController();
export default orderController;
