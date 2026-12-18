import NodeCache from 'node-cache';
import customerRepository from './customer.repository.js';
import { generateToken } from '../../middleware/auth.middleware.js';
import { sendOtpEmail } from '../../utils/mailer.js';
import logger from '../../utils/logger.js';

const otpCache = new NodeCache({ stdTTL: 300 }); // 5 minutes

class CustomerService {
    async createCustomer({ name, email, phone }) {
        try {
            const existing = await customerRepository.findCustomerByEmail(email);
            if (existing) {
                throw new Error('Customer with this email already exists');
            }
            const customer = await customerRepository.createCustomerInDb({ name, email, phone });
            const token = generateToken({
                userId: customer.id,
                email: customer.email,
                role: 'CUSTOMER',
            });
            return { customer, token };
        } catch (error) {
            logger.error(`CustomerService >>>> createCustomer >>>> Error: ${error.message}`);
            throw error;
        }
    }

    async sendOtp(email) {
        try {
            const customer = await customerRepository.findCustomerByEmail(email);
            if (!customer) {
                throw new Error('Customer not found with this email');
            }
            const otp = String(Math.floor(100000 + Math.random() * 900000));
            otpCache.set(email.toLowerCase(), otp);
            await sendOtpEmail({ to: email, otp });
            return { email, message: 'OTP sent to your email' };
        } catch (error) {
            logger.error(`CustomerService >>>> sendOtp >>>> Error: ${error.message}`);
            throw error;
        }
    }

    async verifyOtp({ email, otp, name, phone }) {
        try {
            const key = email.toLowerCase();
            const cachedOtp = otpCache.get(key);

            if (!cachedOtp || cachedOtp !== otp) {
                throw new Error('Invalid or expired OTP');
            }

            otpCache.del(key);

            const customer = await customerRepository.findCustomerByEmail(email);
            if (!customer) {
                throw new Error('Customer not found with this email');
            }

            const token = generateToken({
                userId: customer.id,
                email: customer.email,
                role: 'CUSTOMER',
            });

            return { customer, token };
        } catch (error) {
            logger.error(`CustomerService >>>> verifyOtp >>>> Error: ${error.message}`);
            throw error;
        }
    }
}

const customerService = new CustomerService();
export default customerService;
