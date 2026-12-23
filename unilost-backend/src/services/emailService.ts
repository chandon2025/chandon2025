import { mailTransporter } from "../config/mailer";
import { env } from "../config/env";
import { logger } from "../utils/logger";

export interface EmailPayload {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

export async function sendEmail(payload: EmailPayload): Promise<void> {
  if (!mailTransporter) {
    logger.info(`[Email Preview] To: ${payload.to} | Subject: ${payload.subject}`);
    return;
  }

  try {
    await mailTransporter.sendMail({
      from: env.EMAIL_FROM,
      to: payload.to,
      subject: payload.subject,
      text: payload.text,
      html: payload.html ?? `<p>${payload.text}</p>`,
    });
  } catch (error) {
    logger.error("Failed to send email", error);
  }
}

export function buildVerificationEmail(name: string, token: string): Omit<EmailPayload, "to"> {
  const link = `${env.CLIENT_URL}/#/verify-email?token=${encodeURIComponent(token)}`;
  return {
    subject: "Verify your UniLost email address",
    text: `Hi ${name}, verify your UniLost account by opening this link: ${link}`,
    html: `<p>Hi <strong>${name}</strong>,</p><p>Verify your UniLost account by clicking the link below:</p><p><a href="${link}">${link}</a></p>`,
  };
}

export function buildPasswordResetEmail(name: string, token: string): Omit<EmailPayload, "to"> {
  const link = `${env.CLIENT_URL}/#/reset-password?token=${encodeURIComponent(token)}`;
  return {
    subject: "Reset your UniLost password",
    text: `Hi ${name}, reset your password using this link (expires in 1 hour): ${link}`,
    html: `<p>Hi <strong>${name}</strong>,</p><p>Reset your UniLost password using the link below (expires in 1 hour):</p><p><a href="${link}">${link}</a></p>`,
  };
}
