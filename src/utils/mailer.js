import nodemailer from 'nodemailer';
import config from '../config/config.js';
import logger from './logger.js';

const transporter = nodemailer.createTransport({
    host: config.SMTP_HOST,
    port: config.SMTP_PORT,
    secure: false,
    auth: {
        user: config.SMTP_USER,
        pass: config.SMTP_PASS,
    },
});

export const sendOtpEmail = async ({ to, otp }) => {
    if (!config.SMTP_USER || !config.SMTP_PASS) {
        logger.info(`[DEV OTP] Email: ${to} | OTP: ${otp}`);
        return { devMode: true };
    }

    const info = await transporter.sendMail({
        from: config.SMTP_USER,
        to,
        subject: 'Your Veggies Login OTP',
        text: `Your OTP for Veggies login is: ${otp}. It is valid for 5 minutes.`,
        html: `<p>Your OTP for <b>Veggies</b> login is: <b>${otp}</b></p><p>It is valid for 5 minutes.</p>`,
    });

    return info;
};
