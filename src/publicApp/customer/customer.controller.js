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
}

const customerController = new CustomerController();
export default customerController;
