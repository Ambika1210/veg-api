import vendorRepository from './vendor.repository.js';
import logger from '../../utils/logger.js';

class VendorService {
    async createVendor(vendorData) {
        try {
            return await vendorRepository.createVendorInDb(vendorData);
        } catch (error) {
            logger.error(`VendorService >>>> createVendor >>>> Error: ${error.message}`, { error: error.message });
            throw error;
        }
    }

    async getVendorById(id) {
        try {
            const vendor = await vendorRepository.findVendorById(id);
            if (!vendor) {
                throw new Error('Vendor not found');
            }
            return vendor;
        } catch (error) {
            logger.error(`VendorService >>>> getVendorById >>>> Error: ${error.message}`, { id, error: error.message });
            throw error;
        }
    }

    async getAllVendors({ page = 1, limit = 10, search, city }) {
        try {
            const pageNum = Math.max(1, parseInt(page, 10) || 1);
            const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10) || 10));
            const offset = (pageNum - 1) * limitNum;

            const { vendors, total } = await vendorRepository.getAllVendorsFromDb({
                limit: limitNum,
                offset,
                search,
                city,
            });

            const totalPages = Math.ceil(total / limitNum);

            return {
                vendors,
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
            logger.error(`VendorService >>>> getAllVendors >>>> Error: ${error.message}`, { error: error.message });
            throw error;
        }
    }

    async updateVendor(id, data) {
        try {
            const existing = await vendorRepository.findVendorById(id);
            if (!existing) {
                throw new Error('Vendor not found');
            }
            return await vendorRepository.updateVendorInDb(id, data);
        } catch (error) {
            logger.error(`VendorService >>>> updateVendor >>>> Error: ${error.message}`, { id, error: error.message });
            throw error;
        }
    }

    async deleteVendor(id) {
        try {
            const existing = await vendorRepository.findVendorById(id);
            if (!existing) {
                throw new Error('Vendor not found');
            }
            return await vendorRepository.deleteVendorFromDb(id);
        } catch (error) {
            logger.error(`VendorService >>>> deleteVendor >>>> Error: ${error.message}`, { id, error: error.message });
            throw error;
        }
    }
}

const vendorService = new VendorService();
export default vendorService;
