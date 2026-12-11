import bcrypt from 'bcryptjs';
import { NextRequest, NextResponse } from 'next/server';
import { execute, queryOne } from '@/lib/db';
import { sendMail } from '@/lib/mailer';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const token = String(body.token || '').trim();
    const password = String(body.password || '').trim();
    const confirmPassword = String(body.confirm_password || '').trim();

    if (!token) {
      return NextResponse.json(
        { success: false, message: 'Reset token is missing.' },
        { status: 422 }
      );
    }
    if (password.length < 6) {
      return NextResponse.json(
        { success: false, message: 'New password must be at least 6 characters.' },
        { status: 422 }
      );
    }
    if (confirmPassword && password !== confirmPassword) {
      return NextResponse.json(
        { success: false, message: 'Passwords do not match.' },
        { status: 422 }
      );
    }

    const row = await queryOne<{
      id: number;
      user_id: number;
      expires_at: string;
      used_at: string | null;
      name: string;
      email: string;
    }>(
      `SELECT t.id, t.user_id, t.expires_at, t.used_at, u.name, u.email
       FROM password_reset_tokens t
       JOIN users u ON u.id = t.user_id
       WHERE t.token = $1
       LIMIT 1`,
      [token]
    );

    if (!row) {
      return NextResponse.json(
        { success: false, message: 'Invalid or unknown password reset link.' },
        { status: 404 }
      );
    }
    if (row.used_at) {
      return NextResponse.json(
        { success: false, message: 'This password reset link has already been used.' },
        { status: 410 }
      );
    }
    if (new Date(row.expires_at).getTime() < Date.now()) {
      return NextResponse.json(
        { success: false, message: 'This password reset link has expired. Please request a new one.' },
        { status: 410 }
      );
    }

    const hashed = await bcrypt.hash(password, 10);
    await execute(
      `UPDATE users
       SET password = $1, failed_login_attempts = 0, locked_until = NULL, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2`,
      [hashed, row.user_id]
    );
    await execute(
      `UPDATE password_reset_tokens SET used_at = CURRENT_TIMESTAMP WHERE id = $1`,
      [row.id]
    );

    if (row.email) {
      await sendMail({
        to: row.email,
        subject: 'Password Changed Successfully — Atharva University Mumbai (AUM CRM)',
        text: `Hello ${row.name},\n\nYour AUM CRM password has been updated successfully. If you did not perform this change, please contact the Administrator immediately.`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #E2E8F0; border-radius: 12px; background: #FFFFFF;">
            <h2 style="margin: 0 0 12px; color: #7A1C1C; font-size: 18px;">Password Updated</h2>
            <p style="color: #334155; font-size: 14px; line-height: 1.6;">Hello <strong>${row.name}</strong>,</p>
            <p style="color: #334155; font-size: 14px; line-height: 1.6;">Your Atharva University Mumbai — AUM CRM (Powered By IIBC) password has been reset successfully. You can now sign in with your new password.</p>
          </div>
        `,
      }).catch(() => {});
    }

    return NextResponse.json({
      success: true,
      message: 'Password reset successfully! Redirecting to sign in...',
    });
  } catch (err) {
    console.error('Reset password error:', err);
    return NextResponse.json(
      { success: false, message: 'Unable to reset password right now.' },
      { status: 500 }
    );
  }
}
