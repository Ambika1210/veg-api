import publicOrderService from './order.service.js';
import { getAuthContext } from '../../middleware/contextStore.js';
import logger from '../../utils/logger.js';

class PublicOrderController {
    async createOrder(req, res) {
        try {
            const authUser = getAuthContext(req);
            const customer_id = authUser?.id || authUser?.userId;

            const order = await publicOrderService.createOrder({ ...req.body, customer_id });
            return res.status(201).json({
                success: true,
                message: 'Order placed successfully',
                data: order,
            });
        } catch (error) {
            logger.error(`PublicOrderController >>>> createOrder >>>> Failed: ${error.message}`);
            if (error.message.includes('not found') || error.message.includes('Insufficient stock')) {
                return res.status(400).json({ success: false, message: error.message });
            }
            return res.status(500).json({
                success: false,
                message: error.message || 'Failed to place order',
            });
        }
    }

    async getMyOrders(req, res) {
        try {
            const authUser = getAuthContext(req);
            const customer_id = authUser?.id || authUser?.userId;

            const orders = await publicOrderService.getMyOrders(customer_id);
            return res.status(200).json({
                success: true,
                message: 'Orders fetched successfully',
                data: orders,
            });
        } catch (error) {
            logger.error(`PublicOrderController >>>> getMyOrders >>>> Failed: ${error.message}`);
            return res.status(500).json({
                success: false,
                message: error.message || 'Failed to fetch orders',
            });
        }
    }
}

const publicOrderController = new PublicOrderController();
export default publicOrderController;
