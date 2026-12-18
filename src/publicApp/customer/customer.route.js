import { Router } from 'express';
import CustomerController from './customer.controller.js';
import { validate } from '../../middleware/validate.js';
import { createCustomerSchema, sendOtpSchema, verifyOtpSchema } from './customer.validation.js';

const router = Router();

router.post('/mobile/customers/create-customer', validate(createCustomerSchema), CustomerController.createCustomer);
router.post('/mobile/customers/send-otp', validate(sendOtpSchema), CustomerController.sendOtp);
router.post('/mobile/customers/verify-otp', validate(verifyOtpSchema), CustomerController.verifyOtp);

export default router;
