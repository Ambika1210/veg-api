import { z } from 'zod';

export const createPublicOrderSchema = z.object({
    vendor_id: z.string().uuid('Invalid vendor_id UUID'),
    address_id: z.string().uuid('Invalid address_id UUID'),
    product_id: z.string().uuid('Invalid product_id UUID'),
    quantity: z.coerce.number().positive('Quantity must be > 0').default(1),
    payment_method: z.enum(['COD', 'ONLINE']).optional().default('COD'),
});
