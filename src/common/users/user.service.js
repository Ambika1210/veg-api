import userRepository from './user.repository.js';
import logger from '../../utils/logger.js';

class UserService {
    async registerUser(userData) {
        try {
            const { vendor_id, name, email, phone, password, password_hash, role } = userData;
            const finalPassword = password_hash || password;
            const finalRole = role || 'ADMIN';

            if (!name || !email || !finalPassword) {
                throw new Error('Name, email, and password are required');
            }

            if (finalRole === 'ADMIN' && !vendor_id) {
                throw new Error('vendor_id is required for ADMIN');
            }

            const finalVendorId = finalRole === 'SUPER_ADMIN' ? null : vendor_id;

            const existingEmail = await userRepository.findUserByEmail(email);
            if (existingEmail) {
                throw new Error('User with this email already exists');
            }

            if (phone) {
                const existingPhone = await userRepository.findUserByPhone(phone);
                if (existingPhone) {
                    throw new Error('User with this phone number already exists');
                }
            }

            const newUser = await userRepository.createUserInDb({
                vendor_id: finalVendorId,
                name,
                email,
                phone,
                password_hash: finalPassword,
                role: finalRole,
            });

            return newUser;
        } catch (error) {
            logger.error(`UserService >>>> registerUser >>>> Error: ${error.message}`, { error: error.message });
            throw error;
        }
    };

    async getAllUsers({ page = 1, limit = 10, role, search, vendor_id }) {
        try {
            const pageNum = Math.max(1, parseInt(page, 10) || 1);
            const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10) || 10));
            const offset = (pageNum - 1) * limitNum;

            const { users, total } = await userRepository.getAllUsersFromDb({
                limit: limitNum,
                offset,
                role,
                search,
                vendor_id,
            });

            const totalPages = Math.ceil(total / limitNum);

            return {
                users,
                pagination: {
                    total,
                    page: pageNum,
                    limit: limitNum,
                    totalPages,
                    hasNextPage: pageNum < totalPages,
                    hasPrevPage: pageNum > 1,
                },
            };
        } catch (error) {
            logger.error(`UserService >>>> getAllUsers >>>> Error: ${error.message}`, { error: error.message });
            throw error;
        }
    };

    async getUserById(id) {
        try {
            const user = await userRepository.findUserById(id);
            if (!user) {
                throw new Error('User not found');
            }
            return user;
        } catch (error) {
            logger.error(`UserService >>>> getUserById >>>> Error: ${error.message}`, { id, error: error.message });
            throw error;
        }
    };

    async updateUser(id, updateData) {
        try {
            const existingUser = await findUserById(id);
            if (!existingUser) {
                throw new Error('User not found');
            }

            if (updateData.mobile_number && updateData.mobile_number !== existingUser.mobile_number) {
                const existingMobile = await findUserByMobile(updateData.mobile_number);
                if (existingMobile && existingMobile.id !== id) {
                    throw new Error('User with this mobile number already exists');
                }
            }

            const updatedUser = await userRepository.updateUserInDb(id, updateData);
            return updatedUser;
        } catch (error) {
            logger.error(`UserService >>>> updateUser >>>> Error: ${error.message}`, { id, error: error.message });
            throw error;
        }
    };

    async deleteUser(id) {
        try {
            const existingUser = await findUserById(id);
            if (!existingUser) {
                throw new Error('User not found');
            }

            const deletedUser = await userRepository.deleteUserFromDb(id);
            return deletedUser;
        } catch (error) {
            logger.error(`UserService >>>> deleteUser >>>> Error: ${error.message}`, { id, error: error.message });
            throw error;
        }
    };
}

const userService = new UserService();
export default userService;
