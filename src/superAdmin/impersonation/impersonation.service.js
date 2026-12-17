import vendorService from '../stores/store.service.js';
import userRepository from '../../common/users/user.repository.js';
import { generateToken } from '../../middleware/auth.middleware.js';
import logger from '../../utils/logger.js';

class ImpersonationService {
    async switchToStore(storeId, authUser) {
        try {
            const vendor = await vendorService.getVendorById(storeId);
            const superAdminId = authUser.id || authUser.userId;

            const token = generateToken({
                userId: superAdminId,
                email: authUser.email,
                role: 'ADMIN',
                vendor_id: vendor.id,
                is_impersonating: true,
                impersonated_by: superAdminId,
            });

            return {
                token,
                user: {
                    id: superAdminId,
                    name: authUser.name,
                    email: authUser.email,
                    role: 'ADMIN',
                    vendor_id: vendor.id,
                    is_impersonating: true,
                    vendor,
                },
            };
        } catch (error) {
            logger.error(`ImpersonationService >>>> switchToStore >>>> Error: ${error.message}`);
            throw error;
        }
    }

    async switchBack(authUser) {
        try {
            if (!authUser?.is_impersonating || !authUser?.impersonated_by) {
                throw new Error('Not currently impersonating any store');
            }

            const superAdmin = await userRepository.findUserById(authUser.impersonated_by);
            if (!superAdmin) {
                throw new Error('Original Super Admin not found');
            }

            const token = generateToken({
                userId: superAdmin.id,
                email: superAdmin.email,
                role: superAdmin.role,
            });

            return {
                token,
                user: superAdmin,
            };
        } catch (error) {
            logger.error(`ImpersonationService >>>> switchBack >>>> Error: ${error.message}`);
            throw error;
        }
    }
}

const impersonationService = new ImpersonationService();
export default impersonationService;
