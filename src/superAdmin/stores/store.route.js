import { Router } from 'express';
import VendorController from './store.controller.js';
import { validate } from '../../middleware/validate.js';
import { createVendorSchema, updateVendorSchema } from './store.validation.js';
import { checkPermission } from '../../middleware/auth.middleware.js';

const router = Router();

// Create store
router.post('/stores/create-store', checkPermission('store:create'), validate(createVendorSchema), VendorController.createVendor);

// Get all stores
router.get('/stores/get-all-stores', checkPermission('store:get'), VendorController.getAllVendors);

// Get store by id
router.get('/stores/:id/get-store-detail', checkPermission('store:get'), VendorController.getVendorById);

// Update store
router.patch('/stores/:id/update-store', checkPermission('store:update'), validate(updateVendorSchema), VendorController.updateVendor);

// Delete store
router.delete('/stores/:id/delete-store', checkPermission('store:delete'), VendorController.deleteVendor);

export default router;
