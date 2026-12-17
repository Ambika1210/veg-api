import { z } from 'zod';

export const createVendorSchema = z.object({
    store_name: z.string({ required_error: 'Store name is required' }).min(2, 'Store name must be at least 2 characters'),
    store_image: z.string().optional().nullable().or(z.literal('')),
    store_address: z.string({ required_error: 'Store address is required' }).min(5, 'Store address must be at least 5 characters'),
    city: z.string().optional().default('Delhi'),
    pincode: z.string().min(4, 'Pincode must be at least 4 digits').max(10).optional().nullable(),
    contact_phone: z.string().min(10, 'Phone must be at least 10 digits').max(15).optional().nullable(),
    is_verified: z.boolean().optional().default(false),
    is_open: z.boolean().optional().default(true),
    commission_rate: z.coerce.number().min(0).max(100).optional().default(10.0),
});

export const updateVendorSchema = z.object({
    store_name: z.string().min(2).optional(),
    store_image: z.string().optional().nullable(),
    store_address: z.string().min(5).optional(),
    city: z.string().optional(),
    pincode: z.string().optional().nullable(),
    contact_phone: z.string().optional().nullable(),
    is_verified: z.boolean().optional(),
    is_open: z.boolean().optional(),
    commission_rate: z.coerce.number().min(0).max(100).optional(),
});
