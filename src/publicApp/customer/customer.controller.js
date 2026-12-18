import customerService from './customer.service.js';
import logger from '../../utils/logger.js';

class CustomerController {
    async createCustomer(req, res) {
        try {
            const customer = await customerService.createCustomer(req.body);
            return res.status(201).json({
                success: true,
                message: 'Customer created successfully',
                data: customer,
            });
        } catch (error) {
            logger.error(`CustomerController >>>> createCustomer >>>> Failed: ${error.message}`);
            if (error.message.includes('already exists')) {
                return res.status(409).json({ success: false, message: error.message });
            }
            return res.status(500).json({
                success: false,
                message: error.message || 'Failed to create customer',
            });
        }
    }

    async sendOtp(req, res) {
        try {
            const result = await customerService.sendOtp(req.body.email);
            return res.status(200).json({
                success: true,
                message: result.message,
                data: { email: result.email },
            });
        } catch (error) {
            logger.error(`CustomerController >>>> sendOtp >>>> Failed: ${error.message}`);
            if (error.message.includes('not found')) {
                return res.status(404).json({ success: false, message: error.message });
            }
            return res.status(500).json({
                success: false,
                message: error.message || 'Failed to send OTP',
            });
        }
    }

    async verifyOtp(req, res) {
        try {
            const result = await customerService.verifyOtp(req.body);
            return res.status(200).json({
                success: true,
                message: 'Login successful',
                data: result,
            });
        } catch (error) {
            logger.error(`CustomerController >>>> verifyOtp >>>> Failed: ${error.message}`);
            if (error.message.includes('Invalid or expired OTP')) {
                return res.status(400).json({ success: false, message: error.message });
            }
            return res.status(500).json({
                success: false,
                message: error.message || 'Failed to verify OTP',
            });
        }
    }
}

const customerController = new CustomerController();
export default customerController;
