import { z } from 'zod';

export const createOrderSchema = z.object({
    vendor_id: z.string().uuid('Invalid vendor_id'),
    address_id: z.string().uuid('Invalid address_id'),
    payment_method: z.enum(['COD', 'ONLINE']).optional().default('COD'),
    items: z.array(
        z.object({
            product_id: z.string().uuid('Invalid product_id'),
            product_name: z.string().min(1),
            quantity: z.coerce.number().positive(),
            price: z.coerce.number().int().min(0), // in paise
        })
    ).min(1, 'Order must have at least 1 item'),
});

export const updateOrderStatusSchema = z.object({
    order_status: z.enum(['PENDING', 'ACCEPTED', 'PACKING', 'DELIVERED', 'CANCELLED']).optional(),
    payment_status: z.enum(['PENDING', 'PAID', 'FAILED']).optional(),
});
