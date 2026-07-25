import nodemailer from 'nodemailer';
import { Resend } from 'resend';

const FROM = process.env.SMTP_FROM || process.env.SMTP_USER || 'noreply@bookshop.com';
const APP_NAME = process.env.APP_NAME || 'The Old Library';

/** Prefer Resend (one API key). Fallback: SMTP (host + user + pass). */
export function isEmailConfigured() {
  return !!(process.env.RESEND_API_KEY || (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS));
}

async function sendViaResend(to, resetLink) {
  const resend = new Resend(process.env.RESEND_API_KEY);
  const from = process.env.SMTP_FROM || 'onboarding@resend.dev';
  const { data, error } = await resend.emails.send({
    from: `${APP_NAME} <${from}>`,
    to: [to],
    subject: `Reset your password – ${APP_NAME}`,
    html: `
      <p>You requested a password reset.</p>
      <p>Click the link below to set a new password (valid for 1 hour):</p>
      <p><a href="${resetLink}">${resetLink}</a></p>
      <p>If you didn't request this, you can ignore this email.</p>
      <p>— ${APP_NAME}</p>
    `,
  });
  if (error) throw new Error(error.message);
  return !!data?.id;
}

async function sendViaSmtp(to, resetLink) {
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true',
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  await transporter.sendMail({
    from: FROM,
    to,
    subject: `Reset your password – ${APP_NAME}`,
    html: `
      <p>You requested a password reset.</p>
      <p>Click the link below to set a new password (valid for 1 hour):</p>
      <p><a href="${resetLink}">${resetLink}</a></p>
      <p>If you didn't request this, you can ignore this email.</p>
      <p>— ${APP_NAME}</p>
    `,
    text: `Reset your password: ${resetLink} (valid 1 hour). If you didn't request this, ignore this email.`,
  });
}

export async function sendPasswordResetEmail(to, resetLink) {
  if (!isEmailConfigured()) return { sent: false };
  try {
    if (process.env.RESEND_API_KEY) {
      const ok = await sendViaResend(to, resetLink);
      return { sent: ok };
    }
    if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
      await sendViaSmtp(to, resetLink);
      return { sent: true };
    }
    return { sent: false };
  } catch (err) {
    console.error('Send reset email error:', err.message);
    return { sent: false, error: err.message };
  }
}
