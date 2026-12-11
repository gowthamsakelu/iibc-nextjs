import { NextRequest, NextResponse } from 'next/server';
import { sendOtpEmail } from '@/lib/mailer';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const email = String(body.email || '').trim().toLowerCase();
    const purpose = String(body.purpose || 'verification').trim() || 'verification';
    const name = String(body.name || 'User').trim() || 'User';

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { success: false, message: 'A valid email address is required.' },
        { status: 422 }
      );
    }

    const res = await sendOtpEmail(email, purpose, name);
    if (!res.sent) {
      return NextResponse.json(
        { success: false, message: res.reason || 'Failed to send OTP email.' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `OTP sent to ${email}`,
    });
  } catch (err) {
    console.error('send-otp error:', err);
    return NextResponse.json(
      { success: false, message: 'Could not send OTP right now. Please try again.' },
      { status: 500 }
    );
  }
}
