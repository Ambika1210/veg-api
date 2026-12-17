import { z } from 'zod';

export const createCustomerSchema = z.object({
    email: z.string({ required_error: 'Email is required' }).email('Invalid email address'),
    name: z.string().min(1).optional().nullable(),
    phone: z.string().min(10).max(15).optional().nullable(),
});
