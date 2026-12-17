import customerRepository from './customer.repository.js';
import logger from '../../utils/logger.js';

class CustomerService {
    async createCustomer({ name, email, phone }) {
        try {
            const existing = await customerRepository.findCustomerByEmail(email);
            if (existing) {
                throw new Error('Customer with this email already exists');
            }
            return await customerRepository.createCustomerInDb({ name, email, phone });
        } catch (error) {
            logger.error(`CustomerService >>>> createCustomer >>>> Error: ${error.message}`);
            throw error;
        }
    }
}

const customerService = new CustomerService();
export default customerService;
