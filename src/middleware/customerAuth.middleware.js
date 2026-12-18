import { verifyToken } from './auth.middleware.js';
import customerRepository from '../publicApp/customer/customer.repository.js';
import { setAuthContext } from './contextStore.js';
import logger from '../utils/logger.js';

class CustomerAuthMiddleware {
    async protectCustomer(req, res, next) {
        try {
            const token = req.headers.authorization?.split(' ')[1];
            if (!token) {
                return res.status(401).json({ success: false, message: 'No token provided' });
            }

            const payload = await verifyToken(token);
            const customerId = payload.userId || payload.id;

            if (!customerId) {
                return res.status(401).json({ success: false, message: 'Invalid token payload' });
            }

            const customer = await customerRepository.findCustomerById(customerId);
            if (!customer) {
                return res.status(404).json({ success: false, message: 'Customer not found' });
            }

            if (customer.is_active === false) {
                return res.status(403).json({ success: false, message: 'Customer account is inactive' });
            }

            setAuthContext(req, { ...customer, ...payload });
            next();
        } catch (err) {
            logger.error(`CustomerAuthMiddleware Error: ${err.message}`);
            return res.status(401).json({ success: false, message: 'Session expired. Please login again' });
        }
    }
}

const customerAuthMiddleware = new CustomerAuthMiddleware();
export const protectCustomer = (req, res, next) => customerAuthMiddleware.protectCustomer(req, res, next);
export default customerAuthMiddleware;
