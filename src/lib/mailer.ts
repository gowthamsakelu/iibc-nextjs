import nodemailer from 'nodemailer';

export interface SendMailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export function isMailerConfigured(): boolean {
  return Boolean(process.env.SMTP_USER && process.env.SMTP_PASS);
}

export async function sendMail(opts: SendMailOptions): Promise<{ sent: boolean; reason?: string }> {
  const user = (process.env.SMTP_USER || '').trim();
  const pass = (process.env.SMTP_PASS || '').trim();

  if (!user || !pass) {
    return {
      sent: false,
      reason: 'SMTP_USER / SMTP_PASS not configured in environment variables yet.',
    };
  }

  const host = (process.env.SMTP_HOST || 'smtp.gmail.com').trim();
  const port = Number(process.env.SMTP_PORT || 587);
  const secure = port === 465;
  const from = (process.env.SMTP_FROM || `"Atharva University Mumbai - IIBC" <${user}>`).trim();

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
  });

  await transporter.sendMail({
    from,
    to: opts.to,
    subject: opts.subject,
    text: opts.text || opts.subject,
    html: opts.html,
  });

  return { sent: true };
}
