import { Router } from 'express';
import PublicOrderController from './order.controller.js';
import { validate } from '../../middleware/validate.js';
import { createPublicOrderSchema } from './order.validation.js';
import { protectCustomer } from '../../middleware/customerAuth.middleware.js';

const router = Router();

router.post('/mobile/orders/create-order', protectCustomer, validate(createPublicOrderSchema), PublicOrderController.createOrder);
router.get('/mobile/orders/get-my-orders', protectCustomer, PublicOrderController.getMyOrders);

export default router;
