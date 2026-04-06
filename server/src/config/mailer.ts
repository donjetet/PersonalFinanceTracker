import nodemailer from 'nodemailer';
import { env } from './env';

export const transporter = env.EMAIL_HOST
  ? nodemailer.createTransport({
      host: env.EMAIL_HOST,
      port: env.EMAIL_PORT,
      auth: {
        user: env.EMAIL_USER,
        pass: env.EMAIL_PASS,
      },
    })
  : null;
