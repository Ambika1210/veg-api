import { z } from 'zod';

export const createProductSchema = z.object({
    name: z.string({ required_error: 'Product name is required' }).min(1, 'Product name cannot be empty'),
    category: z.string().optional().default('VEGETABLES'),
    image: z.string().optional().nullable().or(z.literal('')),
    price: z.coerce.number({ required_error: 'Price is required' }).min(0, 'Price must be >= 0'),
    stock_quantity: z.coerce.number().min(0, 'Quantity must be >= 0').optional().default(0),
    unit: z.string().optional().default('kg'),
    is_available: z.boolean().optional().default(true),
});

export const updateProductSchema = z.object({
    name: z.string().min(1).optional(),
    category: z.string().optional(),
    image: z.string().optional().nullable().or(z.literal('')),
    price: z.coerce.number().min(0).optional(),
    stock_quantity: z.coerce.number().min(0).optional(),
    unit: z.string().optional(),
    is_available: z.boolean().optional(),
});
