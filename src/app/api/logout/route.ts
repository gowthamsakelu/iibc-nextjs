import { NextRequest, NextResponse } from 'next/server';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/auth';
import { execute } from '@/lib/db';

async function handleLogout(req: NextRequest) {
  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (token) {
    const decoded = await verifySessionToken(token);
    if (decoded?.sid) {
      await execute('DELETE FROM user_sessions WHERE session_id = $1', [decoded.sid]).catch(() => {});
    }
  }
  const res = NextResponse.json({
    success: true,
    message: 'Logged out successfully.',
    redirect: '/login',
  });
  res.cookies.delete(SESSION_COOKIE_NAME);
  return res;
}

export async function POST(req: NextRequest) {
  return handleLogout(req);
}

export async function GET(req: NextRequest) {
  return handleLogout(req);
}
