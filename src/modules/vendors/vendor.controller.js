import vendorService from './vendor.service.js';
import userRepository from '../users/user.repository.js';
import { generateToken } from '../../middleware/auth.middleware.js';
import { getAuthContext } from '../../middleware/contextStore.js';
import logger from '../../utils/logger.js';

class VendorController {
    async createVendor(req, res) {
        try {
            const vendor = await vendorService.createVendor(req.body);
            return res.status(201).json({
                success: true,
                message: 'Vendor created successfully',
                data: vendor,
            });
        } catch (error) {
            logger.error(`VendorController >>>> createVendor >>>> Failed: ${error.message}`);
            return res.status(500).json({
                success: false,
                message: error.message || 'Failed to create vendor',
            });
        }
    }

    async getAllVendors(req, res) {
        try {
            const { page, limit, search, city } = req.query;
            const result = await vendorService.getAllVendors({ page, limit, search, city });
            return res.status(200).json({
                success: true,
                message: 'Vendors retrieved successfully',
                data: result.vendors,
                pagination: result.pagination,
            });
        } catch (error) {
            logger.error(`VendorController >>>> getAllVendors >>>> Failed: ${error.message}`);
            return res.status(500).json({
                success: false,
                message: error.message || 'Failed to retrieve vendors',
            });
        }
    }

    async getVendorById(req, res) {
        try {
            const { id } = req.params;
            const vendor = await vendorService.getVendorById(id);
            return res.status(200).json({
                success: true,
                message: 'Vendor retrieved successfully',
                data: vendor,
            });
        } catch (error) {
            logger.error(`VendorController >>>> getVendorById >>>> Failed: ${error.message}`);
            if (error.message.includes('not found')) {
                return res.status(404).json({ success: false, message: error.message });
            }
            return res.status(500).json({
                success: false,
                message: error.message || 'Failed to retrieve vendor',
            });
        }
    }

    async updateVendor(req, res) {
        try {
            const { id } = req.params;
            const vendor = await vendorService.updateVendor(id, req.body);
            return res.status(200).json({
                success: true,
                message: 'Vendor updated successfully',
                data: vendor,
            });
        } catch (error) {
            logger.error(`VendorController >>>> updateVendor >>>> Failed: ${error.message}`);
            if (error.message.includes('not found')) {
                return res.status(404).json({ success: false, message: error.message });
            }
            return res.status(500).json({
                success: false,
                message: error.message || 'Failed to update vendor',
            });
        }
    }

    async deleteVendor(req, res) {
        try {
            const { id } = req.params;
            const deleted = await vendorService.deleteVendor(id);
            return res.status(200).json({
                success: true,
                message: 'Vendor deleted successfully',
                data: deleted,
            });
        } catch (error) {
            logger.error(`VendorController >>>> deleteVendor >>>> Failed: ${error.message}`);
            if (error.message.includes('not found')) {
                return res.status(404).json({ success: false, message: error.message });
            }
            return res.status(500).json({
                success: false,
                message: error.message || 'Failed to delete vendor',
            });
        }
    }

    async switchVendor(req, res) {
        try {
            const { id } = req.params;
            const authUser = getAuthContext(req);
            const vendor = await vendorService.getVendorById(id);

            const superAdminId = authUser.id || authUser.userId;
            const token = generateToken({
                userId: superAdminId,
                email: authUser.email,
                role: 'ADMIN',
                vendor_id: vendor.id,
                is_impersonating: true,
                impersonated_by: superAdminId,
            });

            return res.status(200).json({
                success: true,
                message: `Switched to vendor "${vendor.store_name}"`,
                data: {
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
                },
            });
        } catch (error) {
            logger.error(`VendorController >>>> switchVendor >>>> Failed: ${error.message}`);
            if (error.message.includes('not found')) {
                return res.status(404).json({ success: false, message: error.message });
            }
            return res.status(500).json({
                success: false,
                message: error.message || 'Failed to switch vendor',
            });
        }
    }

    async switchBack(req, res) {
        try {
            const authUser = getAuthContext(req);
            if (!authUser?.is_impersonating || !authUser?.impersonated_by) {
                return res.status(400).json({
                    success: false,
                    message: 'Not currently impersonating any store',
                });
            }

            const superAdmin = await userRepository.findUserById(authUser.impersonated_by);
            if (!superAdmin) {
                return res.status(404).json({ success: false, message: 'Original Super Admin not found' });
            }

            const token = generateToken({
                userId: superAdmin.id,
                email: superAdmin.email,
                role: superAdmin.role,
            });

            return res.status(200).json({
                success: true,
                message: 'Switched back to Super Admin',
                data: {
                    token,
                    user: superAdmin,
                },
            });
        } catch (error) {
            logger.error(`VendorController >>>> switchBack >>>> Failed: ${error.message}`);
            return res.status(500).json({
                success: false,
                message: error.message || 'Failed to switch back to Super Admin',
            });
        }
    }
}

const vendorController = new VendorController();
export default vendorController;
