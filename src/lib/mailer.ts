import crypto from 'node:crypto';
import nodemailer from 'nodemailer';
import { execute, query, queryOne } from '@/lib/db';

export interface SendMailOptions {
  to?: string | string[];
  bcc?: string | string[];
  subject: string;
  html: string;
  text?: string;
}

function getSmtpConfig() {
  const user = (process.env.SMTP_USER || 'admin@iibcaum.tech').trim();
  const pass = (process.env.SMTP_PASS || process.env.SMTP_PASSWORD || '').trim();
  const host = (process.env.SMTP_HOST || 'smtp.hostinger.com').trim();
  const port = Number(process.env.SMTP_PORT || 465);
  const secure = process.env.SMTP_SECURE ? process.env.SMTP_SECURE === 'true' : port === 465;
  const fromAddress = (process.env.MAIL_FROM_ADDRESS || user).trim();
  const fromName = (process.env.MAIL_FROM_NAME || 'IIBC Administration').trim();
  const from = (process.env.SMTP_FROM || `"${fromName}" <${fromAddress}>`).trim();
  return { user, pass, host, port, secure, from, fromAddress };
}

export function isMailerConfigured(): boolean {
  const cfg = getSmtpConfig();
  return Boolean(cfg.user && cfg.pass);
}

type MailTransporter = ReturnType<typeof nodemailer.createTransport>;

declare global {
  var __iibcMailTransporter: MailTransporter | undefined;
}

function getTransporter(cfg: ReturnType<typeof getSmtpConfig>): MailTransporter {
  if (!globalThis.__iibcMailTransporter) {
    globalThis.__iibcMailTransporter = nodemailer.createTransport({
      host: cfg.host,
      port: cfg.port,
      secure: cfg.secure,
      pool: true,
      maxConnections: 5,
      auth: { user: cfg.user, pass: cfg.pass },
    });
  }
  return globalThis.__iibcMailTransporter;
}

export function buildIibcEmailHtml(opts: {
  title: string;
  greeting?: string;
  bodyHtml: string;
  ctaLabel?: string;
  ctaUrl?: string;
  footerNote?: string;
}): string {
  return `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; border: 1px solid #E2E8F0; border-radius: 14px; background: #FFFFFF;">
      <div style="border-bottom: 2px solid #7B1113; padding-bottom: 12px; margin-bottom: 16px;">
        <div style="font-size: 11px; font-weight: 800; color: #7B1113; letter-spacing: 0.06em; text-transform: uppercase;">Atharva University Mumbai — IIBC</div>
        <h2 style="margin: 4px 0 0; color: #0F172A; font-size: 18px; font-weight: 800;">${opts.title}</h2>
      </div>
      ${opts.greeting ? `<p style="color: #334155; font-size: 14px; line-height: 1.6; margin: 0 0 10px;">${opts.greeting}</p>` : ''}
      <div style="color: #334155; font-size: 14px; line-height: 1.6;">
        ${opts.bodyHtml}
      </div>
      ${
        opts.ctaLabel && opts.ctaUrl
          ? `<div style="margin: 22px 0;">
              <a href="${opts.ctaUrl}" style="display: inline-block; background: #7B1113; color: #FFFFFF; text-decoration: none; font-weight: 700; font-size: 13.5px; padding: 11px 22px; border-radius: 8px;">${opts.ctaLabel}</a>
             </div>`
          : ''
      }
      <div style="margin-top: 20px; padding-top: 12px; border-top: 1px solid #F1F5F9; font-size: 11.5px; color: #64748B;">
        ${opts.footerNote || 'Sent by IIBC Administration • Atharva University Mumbai'}
      </div>
    </div>
  `;
}

export async function sendMail(opts: SendMailOptions): Promise<{ sent: boolean; reason?: string }> {
  const cfg = getSmtpConfig();
  if (!cfg.user || !cfg.pass) {
    return {
      sent: false,
      reason: 'SMTP_USER / SMTP_PASSWORD not configured in environment variables yet.',
    };
  }

  const transporter = getTransporter(cfg);
  await transporter.sendMail({
    from: cfg.from,
    to: opts.to || cfg.fromAddress,
    bcc: opts.bcc,
    subject: opts.subject,
    text: opts.text || opts.subject,
    html: opts.html,
  });

  return { sent: true };
}

export function sendMailSafe(opts: SendMailOptions): void {
  sendMail(opts).catch((err) => {
    console.error('Background email alert failed:', err);
  });
}

export async function sendProjectMembersAlert(
  projectId: number,
  subject: string,
  title: string,
  bodyHtml: string
): Promise<void> {
  try {
    const [teamEmails, leadRow] = await Promise.all([
      query<{ email: string }>(
        `SELECT DISTINCT LOWER(TRIM(email)) AS email FROM team_members WHERE project_id = $1 AND COALESCE(TRIM(email), '') <> ''`,
        [projectId]
      ).catch(() => []),
      queryOne<{ email: string; title: string; lead_name: string }>(
        `SELECT p.title, p.lead_name, u.email
         FROM projects p
         LEFT JOIN users u ON u.id = p.lead_user_id
         WHERE p.id = $1 LIMIT 1`,
        [projectId]
      ).catch(() => null),
    ]);

    const recipients = new Set<string>();
    for (const r of teamEmails) {
      if (r.email && r.email.includes('@')) recipients.add(r.email);
    }
    if (leadRow?.email && leadRow.email.includes('@')) {
      recipients.add(leadRow.email.trim().toLowerCase());
    }
    if (recipients.size === 0) return;

    const list = Array.from(recipients);
    sendMailSafe({
      to: list[0],
      bcc: list.length > 1 ? list.slice(1) : undefined,
      subject,
      html: buildIibcEmailHtml({
        title,
        greeting: `Hello <strong>${leadRow?.lead_name || 'Team'}</strong>,`,
        bodyHtml,
      }),
    });
  } catch (err) {
    console.error('sendProjectMembersAlert error:', err);
  }
}

let otpTableReady = false;
async function ensureOtpTable() {
  if (otpTableReady) return;
  await execute(`
    CREATE TABLE IF NOT EXISTS email_otps (
      id SERIAL PRIMARY KEY,
      email VARCHAR(255) NOT NULL,
      purpose VARCHAR(80) NOT NULL DEFAULT 'verification',
      otp_hash VARCHAR(128) NOT NULL,
      expires_at TIMESTAMP NOT NULL,
      verified_at TIMESTAMP,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
  otpTableReady = true;
}

export async function sendOtpEmail(
  email: string,
  purpose = 'verification',
  recipientName = 'User'
): Promise<{ sent: boolean; reason?: string }> {
  await ensureOtpTable();
  const cleanEmail = email.trim().toLowerCase();
  const otp = String(crypto.randomInt(100000, 999999));
  const otpHash = crypto.createHash('sha256').update(`${cleanEmail}:${purpose}:${otp}`).digest('hex');
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

  await execute(
    `INSERT INTO email_otps (email, purpose, otp_hash, expires_at) VALUES ($1, $2, $3, $4)`,
    [cleanEmail, purpose, otpHash, expiresAt]
  );

  return sendMail({
    to: cleanEmail,
    subject: `Your IIBC Verification OTP: ${otp}`,
    text: `Hello ${recipientName},\n\nYour One-Time Password (OTP) for ${purpose} is: ${otp}\nThis code is valid for 10 minutes.\n\n- IIBC Administration`,
    html: buildIibcEmailHtml({
      title: 'Verification Code (OTP)',
      greeting: `Hello <strong>${recipientName}</strong>,`,
      bodyHtml: `
        <p>Use the following One-Time Password (OTP) to complete your <strong>${purpose}</strong>:</p>
        <div style="margin: 18px 0; padding: 14px; background: #FDF2F2; border: 1px solid #FECDD3; border-radius: 10px; text-align: center;">
          <span style="font-size: 28px; font-weight: 800; letter-spacing: 6px; color: #7B1113;">${otp}</span>
        </div>
        <p style="font-size: 12.5px; color: #64748B;">This OTP is valid for <strong>10 minutes</strong>. Do not share it with anyone.</p>
      `,
    }),
  });
}

export async function verifyOtpCode(
  email: string,
  otp: string,
  purpose = 'verification'
): Promise<boolean> {
  await ensureOtpTable();
  const cleanEmail = email.trim().toLowerCase();
  const cleanOtp = otp.trim();
  const otpHash = crypto.createHash('sha256').update(`${cleanEmail}:${purpose}:${cleanOtp}`).digest('hex');

  const row = await queryOne<{ id: number }>(
    `SELECT id FROM email_otps
     WHERE email = $1 AND purpose = $2 AND otp_hash = $3
       AND verified_at IS NULL AND expires_at > CURRENT_TIMESTAMP
     ORDER BY id DESC LIMIT 1`,
    [cleanEmail, purpose, otpHash]
  );
  if (!row) return false;

  await execute(`UPDATE email_otps SET verified_at = CURRENT_TIMESTAMP WHERE id = $1`, [row.id]);
  return true;
}
