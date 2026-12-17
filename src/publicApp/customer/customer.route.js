import { Router } from 'express';
import CustomerController from './customer.controller.js';
import { validate } from '../../middleware/validate.js';
import { createCustomerSchema } from './customer.validation.js';

const router = Router();

router.post('/mobile/customers/create-customer', validate(createCustomerSchema), CustomerController.createCustomer);

export default router;
