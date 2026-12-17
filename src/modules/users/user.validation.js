import { z } from 'zod';

export const createUserSchema = z.object({
    name: z.string({ required_error: 'Name is required' }).min(1, 'Name cannot be empty'),
    email: z.string({ required_error: 'Email is required' }).email('Invalid email address'),
    password: z.string({ required_error: 'Password is required' }).min(6, 'Password must be at least 6 characters long'),
    phone: z.string().min(10, 'Phone must be at least 10 digits').max(15, 'Phone must not exceed 15 digits').optional().nullable(),
    vendor_id: z.string().uuid('Invalid vendor_id UUID').optional().nullable(),
    role: z.enum(['SUPER_ADMIN', 'ADMIN']).default('ADMIN'),
}).superRefine((data, ctx) => {
    if (data.role === 'ADMIN' && !data.vendor_id) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'vendor_id is required for ADMIN',
            path: ['vendor_id'],
        });
    }
});

export const updateUserSchema = z.object({
    name: z.string().min(1, 'Name cannot be empty').optional(),
    phone: z.string().min(10, 'Phone must be at least 10 digits').max(15, 'Phone must not exceed 15 digits').optional().nullable(),
    vendor_id: z.string().uuid('Invalid vendor_id UUID').optional().nullable(),
    role: z.enum(['SUPER_ADMIN', 'ADMIN']).optional(),
    is_active: z.boolean().optional(),
});
