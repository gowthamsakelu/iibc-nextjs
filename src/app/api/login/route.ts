import { NextRequest, NextResponse } from 'next/server';
import { attemptLogin, SESSION_COOKIE_NAME } from '@/lib/auth';
import { parseRequestBody, getSafeRedirect } from '@/lib/request';
import { APP_CONFIG } from '@/lib/config';

export async function POST(req: NextRequest) {
  try {
    const body = await parseRequestBody(req);
    const identifier = String(body.user_id || body.username || body.email || '');
    const password = String(body.password || '');
    const redirect = getSafeRedirect(body.redirect, '/projects');
    const ip = req.headers.get('x-forwarded-for') || '';
    const ua = req.headers.get('user-agent') || '';

    const result = await attemptLogin(identifier, password, ip, ua);

    if (!result.success) {
      return NextResponse.json({ success: false, message: result.message }, { status: 401 });
    }

    const res = NextResponse.json({
      success: true,
      message: 'Login successful. Redirecting...',
      redirect,
      user: result.user,
    });

    res.cookies.set(SESSION_COOKIE_NAME, result.token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: APP_CONFIG.sessionLifetimeMinutes * 60,
    });

    return res;
  } catch (err) {
    console.error('Login error:', err);
    const msg =
      err instanceof Error && err.message.includes('Database connection URL')
        ? 'Database not configured locally. Add DATABASE_URL to iibc-nextjs/.env.local.'
        : 'Internal server error during login.';
    return NextResponse.json(
      { success: false, message: msg },
      { status: 500 }
    );
  }
}
