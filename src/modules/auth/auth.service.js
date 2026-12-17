import { generateToken } from '../../middleware/auth.middleware.js';
import { findUserForAuth } from './auth.repository.js';
import logger from '../../utils/logger.js';

class AuthService {
    loginUser = async ({ email, mobile_number, password }) => {
        try {
            const user = await findUserForAuth({ email, mobile_number });
            if (!user) {
                throw new Error('Invalid email/mobile number or password');
            }

            if (!user.is_active) {
                throw new Error('User account is deactivated');
            }

            if (user.password_hash !== password) {
                throw new Error('Invalid email/mobile number or password');
            }

            if (user.role !== 'SUPER_ADMIN' && !user.vendor_id) {
                throw new Error('Vendor ID is missing for this account');
            }

            const tokenPayload = {
                userId: user.id,
                email: user.email,
                role: user.role,
            };

            if (user.role !== 'SUPER_ADMIN') {
                tokenPayload.vendor_id = user.vendor_id;
            }

            const token = generateToken(tokenPayload);

            const {
                password_hash: _,
                store_name,
                store_address,
                city,
                pincode,
                contact_phone,
                is_open,
                ...userData
            } = user;

            if (user.vendor_id && store_name) {
                userData.vendor = {
                    id: user.vendor_id,
                    store_name,
                    store_address,
                    city,
                    pincode,
                    contact_phone,
                    is_open,
                };
            }

            return {
                user: userData,
                token,
            };
        } catch (error) {
            logger.error(`AuthService >>>> loginUser >>>> Error: ${error.message}`, {
                email,
                mobile_number,
                error: error.message,
            });
            throw error;
        }
    };
}

const authService = new AuthService();
export default authService;
