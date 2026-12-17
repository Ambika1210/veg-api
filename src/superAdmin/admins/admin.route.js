import { Router } from 'express';
import UserController from '../../common/users/user.controller.js';
import { validate } from '../../middleware/validate.js';
import { createUserSchema } from '../../common/users/user.validation.js';
import { checkPermission } from '../../middleware/auth.middleware.js';

const router = Router();

// Super Admin: Create Store Admin
router.post('/users/create-admin', checkPermission('admin:create'), validate(createUserSchema), UserController.createAdmin);

export default router;
