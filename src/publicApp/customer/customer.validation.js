import { z } from 'zod';

export const createCustomerSchema = z.object({
    email: z.string({ required_error: 'Email is required' }).email('Invalid email address'),
    name: z.string().min(1).optional().nullable(),
    phone: z.string().min(10).max(15).optional().nullable(),
});

export const sendOtpSchema = z.object({
    email: z.string({ required_error: 'Email is required' }).email('Invalid email address'),
});

export const verifyOtpSchema = z.object({
    email: z.string({ required_error: 'Email is required' }).email('Invalid email address'),
    otp: z.string({ required_error: 'OTP is required' }).length(6, 'OTP must be 6 digits'),
    name: z.string().min(1).optional().nullable(),
    phone: z.string().min(10).max(15).optional().nullable(),
});
