import crypto from 'node:crypto';
import nodemailer from 'nodemailer';
import { execute, query, queryOne } from '@/lib/db';

export const EMAIL_ALERTS_PAUSED = process.env.PAUSE_EMAIL_ALERTS !== 'false';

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
        <div style="font-size: 11px; font-weight: 800; color: #7B1113; letter-spacing: 0.06em; text-transform: uppercase;">Atharva University Mumbai — AUM CRM (Powered By IIBC)</div>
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
        ${opts.footerNote || 'Sent by AUM CRM • Powered By IIBC • Atharva University Mumbai'}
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
  if (EMAIL_ALERTS_PAUSED) return;
  sendMail(opts).catch((err) => {
    console.error('Background email alert failed:', err);
  });
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeAndValidateEmails(emails: Array<string | null | undefined>): string[] {
  const unique = new Set<string>();
  for (const raw of emails) {
    const clean = String(raw || '').trim().toLowerCase();
    if (clean && EMAIL_RE.test(clean)) {
      unique.add(clean);
    }
  }
  return Array.from(unique);
}

export async function sendBulkNotificationEmails(opts: {
  recipients: Array<string | null | undefined>;
  subject: string;
  title: string;
  bodyHtml: string;
  greeting?: string;
  ctaLabel?: string;
  ctaUrl?: string;
}): Promise<{ sent: boolean; recipientCount: number; reason?: string }> {
  if (EMAIL_ALERTS_PAUSED) {
    return { sent: false, recipientCount: 0, reason: 'Email alerts are currently paused.' };
  }
  const validList = normalizeAndValidateEmails(opts.recipients);
  if (validList.length === 0) {
    return { sent: false, recipientCount: 0, reason: 'No valid recipient email addresses found.' };
  }
  if (!isMailerConfigured()) {
    return {
      sent: false,
      recipientCount: validList.length,
      reason: 'SMTP_USER / SMTP_PASSWORD not configured in environment variables yet.',
    };
  }

  const html = buildIibcEmailHtml({
    title: opts.title,
    greeting: opts.greeting,
    bodyHtml: opts.bodyHtml,
    ctaLabel: opts.ctaLabel,
    ctaUrl: opts.ctaUrl,
  });

  const BATCH_SIZE = 50;
  for (let i = 0; i < validList.length; i += BATCH_SIZE) {
    const batch = validList.slice(i, i + BATCH_SIZE);
    await sendMail({
      bcc: batch,
      subject: opts.subject,
      html,
    });
  }

  return { sent: true, recipientCount: validList.length };
}

export async function sendProjectMembersAlert(
  projectId: number,
  subject: string,
  title: string,
  bodyHtml: string,
  options: { includeStudents?: boolean; includeFaculty?: boolean; includeAdmins?: boolean } = {}
): Promise<void> {
  if (EMAIL_ALERTS_PAUSED) return;
  const includeStudents = options.includeStudents !== false;
  const includeFaculty = options.includeFaculty !== false;
  const includeAdmins = Boolean(options.includeAdmins);

  try {
    const [teamEmails, regEmails, projRow, allocEmails, adminEmails] = await Promise.all([
      includeStudents
        ? query<{ email: string }>(
            `SELECT DISTINCT LOWER(TRIM(email)) AS email FROM team_members WHERE project_id = $1 AND COALESCE(TRIM(email), '') <> ''`,
            [projectId]
          ).catch(() => [])
        : Promise.resolve([]),
      includeStudents
        ? query<{ email: string }>(
            `SELECT DISTINCT LOWER(TRIM(leader_email)) AS email FROM project_registrations WHERE project_id = $1 AND COALESCE(TRIM(leader_email), '') <> ''`,
            [projectId]
          ).catch(() => [])
        : Promise.resolve([]),
      queryOne<{ email: string | null; title: string; lead_name: string; mentor_name: string | null; class_teacher: string | null }>(
        `SELECT p.title, p.lead_name, p.mentor_name, p.class_teacher, u.email
         FROM projects p
         LEFT JOIN users u ON u.id = p.lead_user_id
         WHERE p.id = $1 LIMIT 1`,
        [projectId]
      ).catch(() => null),
      includeFaculty
        ? query<{ email: string }>(
            `SELECT DISTINCT LOWER(TRIM(u.email)) AS email
             FROM mentor_allocations ma
             JOIN users u ON u.id = ma.faculty_id
             WHERE ma.project_id = $1 AND COALESCE(TRIM(u.email), '') <> ''`,
            [projectId]
          ).catch(() => [])
        : Promise.resolve([]),
      includeAdmins
        ? query<{ email: string }>(
            `SELECT DISTINCT LOWER(TRIM(email)) AS email
             FROM users
             WHERE COALESCE(status, 'Active') = 'Active'
               AND LOWER(TRIM(COALESCE(role, ''))) IN ('admin', 'superadmin', 'super admin')
               AND COALESCE(TRIM(email), '') <> ''`
          ).catch(() => [])
        : Promise.resolve([]),
    ]);

    const facultyNamedEmails =
      includeFaculty && (projRow?.mentor_name || projRow?.class_teacher)
        ? await query<{ email: string }>(
            `SELECT DISTINCT LOWER(TRIM(email)) AS email
             FROM users
             WHERE COALESCE(status, 'Active') = 'Active'
               AND COALESCE(TRIM(email), '') <> ''
               AND (
                 ($1 <> '' AND LOWER(TRIM(name)) = LOWER(TRIM($1)))
                 OR ($2 <> '' AND LOWER(TRIM(name)) = LOWER(TRIM($2)))
               )`,
            [String(projRow?.mentor_name || ''), String(projRow?.class_teacher || '')]
          ).catch(() => [])
        : [];

    const recipients = normalizeAndValidateEmails([
      ...(includeStudents ? teamEmails.map((r) => r.email) : []),
      ...(includeStudents ? regEmails.map((r) => r.email) : []),
      ...(includeStudents && projRow?.email ? [projRow.email] : []),
      ...allocEmails.map((r) => r.email),
      ...facultyNamedEmails.map((r) => r.email),
      ...adminEmails.map((r) => r.email),
    ]);

    if (recipients.length === 0) return;

    const projTitle = projRow?.title ? `<strong>${projRow.title}</strong>` : `Project #${projectId}`;
    sendMailSafe({
      to: recipients[0],
      bcc: recipients.length > 1 ? recipients.slice(1) : undefined,
      subject,
      html: buildIibcEmailHtml({
        title,
        greeting: `Hello ${includeStudents && !includeFaculty ? `<strong>${projRow?.lead_name || 'Team'}</strong>` : 'Team'},`,
        bodyHtml: `<p style="margin-bottom:8px;color:#475569;font-size:13px;">Project: ${projTitle}</p>${bodyHtml}`,
      }),
    });
  } catch (err) {
    console.error('sendProjectMembersAlert error:', err);
  }
}

export async function sendFacultyAssignmentAlert(opts: {
  facultyNames: Array<string | null | undefined>;
  projectId: number;
  projectTitle: string;
  projectRef?: string | null;
  roleLabel: string;
  assignedBy?: string;
}): Promise<void> {
  if (EMAIL_ALERTS_PAUSED) return;
  const names = Array.from(
    new Set(opts.facultyNames.map((n) => String(n || '').trim()).filter(Boolean))
  );
  if (names.length === 0) return;
  try {
    const rows = await query<{ name: string; email: string }>(
      `SELECT DISTINCT name, LOWER(TRIM(email)) AS email
       FROM users
       WHERE COALESCE(status, 'Active') = 'Active'
         AND COALESCE(TRIM(email), '') <> ''
         AND LOWER(TRIM(name)) = ANY($1::text[])`,
      [names.map((n) => n.toLowerCase())]
    ).catch(() => []);
    const emails = normalizeAndValidateEmails(rows.map((r) => r.email));
    if (emails.length === 0) return;

    await sendBulkNotificationEmails({
      recipients: emails,
      subject: `AUM CRM — Assigned as ${opts.roleLabel}: ${opts.projectTitle}`,
      title: `New Project Assignment (${opts.roleLabel})`,
      greeting: 'Hello Faculty,',
      bodyHtml: `
        <p>You have been assigned as <strong>${opts.roleLabel}</strong> for the project <strong>${opts.projectTitle}</strong>${opts.projectRef ? ` (Project ID: <code>${opts.projectRef}</code>)` : ''}.</p>
        ${opts.assignedBy ? `<p><strong>Assigned By:</strong> ${opts.assignedBy}</p>` : ''}
        <p>Please sign in to AUM CRM to review project details, updates, and evaluations.</p>
      `,
    });
  } catch (err) {
    console.error('sendFacultyAssignmentAlert error:', err);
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
