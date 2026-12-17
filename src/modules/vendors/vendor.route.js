import { Router } from 'express';
import VendorController from './vendor.controller.js';
import { validate } from '../../middleware/validate.js';
import { createVendorSchema, updateVendorSchema } from './vendor.validation.js';
import { checkPermission } from '../../middleware/auth.middleware.js';

const router = Router();

// Create vendor
router.post('/vendors/create-vendor', checkPermission('store:create'), validate(createVendorSchema), VendorController.createVendor);

// Get all vendors
router.get('/vendors/get-all-vendors', checkPermission('store:get'), VendorController.getAllVendors);

// Get vendor by id
router.get('/vendors/:id/get-vendor-detail', checkPermission('store:get'), VendorController.getVendorById);

// Update vendor
router.patch('/vendors/:id/update-vendor', checkPermission('store:update'), validate(updateVendorSchema), VendorController.updateVendor);

// Delete vendor
router.delete('/vendors/:id/delete-vendor', checkPermission('store:delete'), VendorController.deleteVendor);

export default router;
