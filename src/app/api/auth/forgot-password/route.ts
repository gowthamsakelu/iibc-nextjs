import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { execute, queryOne } from '@/lib/db';
import { sendMail } from '@/lib/mailer';

let resetTableReady = false;
async function ensureResetTable() {
  if (resetTableReady) return;
  await execute(`
    CREATE TABLE IF NOT EXISTS password_reset_tokens (
      id SERIAL PRIMARY KEY,
      user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      token VARCHAR(128) UNIQUE NOT NULL,
      expires_at TIMESTAMP NOT NULL,
      used_at TIMESTAMP,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
  resetTableReady = true;
}

export async function POST(req: NextRequest) {
  try {
    await ensureResetTable();
    const body = await req.json().catch(() => ({}));
    const identifier = String(body.identifier || body.email || '').trim();

    if (!identifier) {
      return NextResponse.json(
        { success: false, message: 'Please enter your registered Email or User ID.' },
        { status: 422 }
      );
    }

    const user = await queryOne<{ id: number; name: string; email: string }>(
      `SELECT id, name, email
       FROM users
       WHERE LOWER(email) = LOWER($1)
          OR LOWER(emp_id) = LOWER($1)
          OR LOWER(COALESCE(user_id, '')) = LOWER($1)
       LIMIT 1`,
      [identifier]
    );

    if (!user || !user.email) {
      return NextResponse.json({
        success: true,
        message: 'If an account matches that Email / User ID, a password reset link has been sent.',
      });
    }

    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await execute(
      `INSERT INTO password_reset_tokens (user_id, token, expires_at)
       VALUES ($1, $2, $3)`,
      [user.id, token, expiresAt]
    );

    const origin =
      process.env.NEXT_PUBLIC_APP_URL ||
      req.nextUrl.origin ||
      'http://localhost:3000';
    const resetLink = `${origin.replace(/\/$/, '')}/reset-password?token=${token}`;

    const mailRes = await sendMail({
      to: user.email,
      subject: 'Password Reset Request — Atharva University Mumbai (IIBC CRM)',
      text: `Hello ${user.name},\n\nClick the link below to reset your IIBC CRM password (valid for 1 hour):\n${resetLink}\n\nIf you did not request this, please ignore this email.`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #E2E8F0; border-radius: 12px; background: #FFFFFF;">
          <h2 style="margin: 0 0 12px; color: #7A1C1C; font-size: 18px;">Atharva University Mumbai — IIBC CRM</h2>
          <p style="color: #334155; font-size: 14px; line-height: 1.6;">Hello <strong>${user.name}</strong>,</p>
          <p style="color: #334155; font-size: 14px; line-height: 1.6;">We received a request to reset your account password. Click the button below to set a new password (valid for 1 hour):</p>
          <div style="margin: 22px 0;">
            <a href="${resetLink}" style="display: inline-block; background: #7A1C1C; color: #FFFFFF; text-decoration: none; font-weight: 700; font-size: 14px; padding: 11px 22px; border-radius: 8px;">Reset Password</a>
          </div>
          <p style="color: #64748B; font-size: 12px; line-height: 1.5; word-break: break-all;">Or copy this link:<br />${resetLink}</p>
        </div>
      `,
    });

    if (!mailRes.sent) {
      return NextResponse.json(
        {
          success: false,
          message:
            'Official SMTP email credentials (SMTP_USER & SMTP_PASS) are not configured yet in .env.local.',
        },
        { status: 503 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Password reset link sent to ${user.email}. Please check your inbox.`,
    });
  } catch (err) {
    console.error('Forgot password error:', err);
    return NextResponse.json(
      { success: false, message: 'Unable to send reset email right now. Please try again.' },
      { status: 500 }
    );
  }
}
