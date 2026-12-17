import { Router } from 'express';
import UserController from './user.controller.js';
import { validate } from '../../middleware/validate.js';
import { updateUserSchema } from './user.validation.js';
import { checkPermission } from '../../middleware/auth.middleware.js';

const router = Router();

// Get all users (Paginated, search, role filters, store-scoped)
router.get('/user/get-all-users', checkPermission('user:get'), UserController.getAllUsers);

// Get user by id
router.get('/users/:id/get-user-detail', checkPermission('user:get'), UserController.getUserById);

// Update user by id
router.patch('/users/:id/update-user', checkPermission('user:update'), validate(updateUserSchema), UserController.updateUser);

// Delete user by id
router.delete('/users/:id/delete-user', checkPermission('user:delete'), UserController.deleteUser);

export default router;
