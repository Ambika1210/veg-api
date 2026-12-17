import { Router } from 'express';
import ImpersonationController from './impersonation.controller.js';
import { checkPermission } from '../../middleware/auth.middleware.js';

const router = Router();

// Super Admin -> Store impersonation
router.post('/impersonate/store/:id', checkPermission('store:get'), ImpersonationController.switchToStore);

// Store -> Super Admin switch back
router.post('/impersonate/switch-back', checkPermission(), ImpersonationController.switchBack);

export default router;
