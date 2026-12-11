import { NextRequest, NextResponse } from 'next/server';
import { verifyOtpCode } from '@/lib/mailer';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const email = String(body.email || '').trim().toLowerCase();
    const otp = String(body.otp || body.code || '').trim();
    const purpose = String(body.purpose || 'verification').trim() || 'verification';

    if (!email || !otp) {
      return NextResponse.json(
        { success: false, message: 'Email and OTP code are required.' },
        { status: 422 }
      );
    }

    const valid = await verifyOtpCode(email, otp, purpose);
    if (!valid) {
      return NextResponse.json(
        { success: false, message: 'Invalid or expired OTP code.' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'OTP verified successfully.',
    });
  } catch (err) {
    console.error('verify-otp error:', err);
    return NextResponse.json(
      { success: false, message: 'Could not verify OTP right now.' },
      { status: 500 }
    );
  }
}
