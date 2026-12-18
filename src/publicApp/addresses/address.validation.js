import { z } from 'zod';

export const createAddressSchema = z.object({
    address_line: z.string({ required_error: 'Address line is required' }).min(5, 'Address must be at least 5 characters'),
    city: z.string().optional().default('Delhi'),
    pincode: z.string().min(4).max(10).optional().nullable(),
    is_default: z.boolean().optional().default(false),
});

export const updateAddressSchema = z.object({
    address_line: z.string().min(5).optional(),
    city: z.string().optional(),
    pincode: z.string().min(4).max(10).optional().nullable(),
    is_default: z.boolean().optional(),
});
