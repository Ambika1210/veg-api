import addressRepository from './address.repository.js';
import logger from '../../utils/logger.js';

class AddressService {
    async createAddress(data) {
        try {
            return await addressRepository.createAddressInDb(data);
        } catch (error) {
            logger.error(`AddressService >>>> createAddress >>>> Error: ${error.message}`);
            throw error;
        }
    }

    async getAddresses(customer_id) {
        try {
            return await addressRepository.getAddressesByCustomerId(customer_id);
        } catch (error) {
            logger.error(`AddressService >>>> getAddresses >>>> Error: ${error.message}`);
            throw error;
        }
    }

    async updateAddress(id, customer_id, data) {
        try {
            const existing = await addressRepository.findAddressById(id);
            if (!existing || existing.customer_id !== customer_id) {
                throw new Error('Address not found');
            }
            return await addressRepository.updateAddressInDb(id, customer_id, data);
        } catch (error) {
            logger.error(`AddressService >>>> updateAddress >>>> Error: ${error.message}`);
            throw error;
        }
    }

    async deleteAddress(id, customer_id) {
        try {
            const existing = await addressRepository.findAddressById(id);
            if (!existing || existing.customer_id !== customer_id) {
                throw new Error('Address not found');
            }
            return await addressRepository.deleteAddressFromDb(id, customer_id);
        } catch (error) {
            logger.error(`AddressService >>>> deleteAddress >>>> Error: ${error.message}`);
            throw error;
        }
    }
}

const addressService = new AddressService();
export default addressService;
