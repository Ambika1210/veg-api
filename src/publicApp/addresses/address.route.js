import { Router } from 'express';
import AddressController from './address.controller.js';
import { validate } from '../../middleware/validate.js';
import { createAddressSchema, updateAddressSchema } from './address.validation.js';
import { protectCustomer } from '../../middleware/customerAuth.middleware.js';

const router = Router();

router.post('/mobile/addresses/create-address', protectCustomer, validate(createAddressSchema), AddressController.createAddress);
router.get('/mobile/addresses/get-all-addresses', protectCustomer, AddressController.getAddresses);
router.patch('/mobile/addresses/:id/update-address', protectCustomer, validate(updateAddressSchema), AddressController.updateAddress);
router.delete('/mobile/addresses/:id/delete-address', protectCustomer, AddressController.deleteAddress);

export default router;
