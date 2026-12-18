import addressService from './address.service.js';
import { getAuthContext } from '../../middleware/contextStore.js';
import logger from '../../utils/logger.js';

class AddressController {
    async createAddress(req, res) {
        try {
            const authUser = getAuthContext(req);
            const customer_id = authUser?.id || authUser?.userId;
            const address = await addressService.createAddress({ ...req.body, customer_id });
            return res.status(201).json({
                success: true,
                message: 'Address saved successfully',
                data: address,
            });
        } catch (error) {
            logger.error(`AddressController >>>> createAddress >>>> Failed: ${error.message}`);
            return res.status(500).json({
                success: false,
                message: error.message || 'Failed to save address',
            });
        }
    }

    async getAddresses(req, res) {
        try {
            const authUser = getAuthContext(req);
            const customer_id = authUser?.id || authUser?.userId;
            const addresses = await addressService.getAddresses(customer_id);
            return res.status(200).json({
                success: true,
                message: 'Addresses retrieved successfully',
                data: addresses,
            });
        } catch (error) {
            logger.error(`AddressController >>>> getAddresses >>>> Failed: ${error.message}`);
            return res.status(500).json({
                success: false,
                message: error.message || 'Failed to retrieve addresses',
            });
        }
    }

    async updateAddress(req, res) {
        try {
            const authUser = getAuthContext(req);
            const customer_id = authUser?.id || authUser?.userId;
            const { id } = req.params;
            const address = await addressService.updateAddress(id, customer_id, req.body);
            return res.status(200).json({
                success: true,
                message: 'Address updated successfully',
                data: address,
            });
        } catch (error) {
            logger.error(`AddressController >>>> updateAddress >>>> Failed: ${error.message}`);
            if (error.message.includes('not found')) {
                return res.status(404).json({ success: false, message: error.message });
            }
            return res.status(500).json({
                success: false,
                message: error.message || 'Failed to update address',
            });
        }
    }

    async deleteAddress(req, res) {
        try {
            const authUser = getAuthContext(req);
            const customer_id = authUser?.id || authUser?.userId;
            const { id } = req.params;
            const deleted = await addressService.deleteAddress(id, customer_id);
            return res.status(200).json({
                success: true,
                message: 'Address deleted successfully',
                data: deleted,
            });
        } catch (error) {
            logger.error(`AddressController >>>> deleteAddress >>>> Failed: ${error.message}`);
            if (error.message.includes('not found')) {
                return res.status(404).json({ success: false, message: error.message });
            }
            return res.status(500).json({
                success: false,
                message: error.message || 'Failed to delete address',
            });
        }
    }
}

const addressController = new AddressController();
export default addressController;
