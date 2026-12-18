import { Router } from 'express';
import OrderController from './order.controller.js';
import { validate } from '../../middleware/validate.js';
import { createOrderSchema, updateOrderStatusSchema } from './order.validation.js';
import { checkPermission } from '../../middleware/auth.middleware.js';
import { protectCustomer } from '../../middleware/customerAuth.middleware.js';

const router = Router();

// Customer: Place order (requires customer login)
router.post('/orders/create-order', protectCustomer, validate(createOrderSchema), OrderController.createOrder);

// Store Admin: Get all orders for store
router.get('/orders/get-all-orders', checkPermission('order:get'), OrderController.getAllOrders);

// Store Admin: Get order detail with items
router.get('/orders/:id/get-order-detail', checkPermission('order:get'), OrderController.getOrderById);

// Store Admin: Update order/payment status
router.patch('/orders/:id/update-order-status', checkPermission('order:update'), validate(updateOrderStatusSchema), OrderController.updateOrderStatus);

export default router;
