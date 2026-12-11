import { NextRequest, NextResponse } from 'next/server';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/auth';

const PUBLIC_EXACT_PATHS = new Set([
  '/login',
  '/logout',
  '/register',
  '/reset-password',
  '/api/login',
  '/api/signup',
  '/api/logout',
  '/api/auth/forgot-password',
  '/api/auth/reset-password',
  '/api/auth/send-otp',
  '/api/auth/verify-otp',
  '/health',
  '/api/health',
  '/faculty-registration',
  '/api/faculty-registration',
  '/funded-project-registration',
  '/api/funded-project-registration',
  '/api/mentors',
  '/api/departments',
]);

const PUBLIC_PREFIXES = [
  '/faculty-registration',
  '/api/faculty-registration',
  '/funded-project-registration',
  '/api/funded-project-registration',
  '/register/',
  '/project-register/',
  '/project-registration/',
  '/storage/uploads/registrations/',
  '/api/uploads/registrations/',
  '/assets/',
  '/_next/',
  '/favicon.ico',
];

export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;

  if (
    PUBLIC_EXACT_PATHS.has(pathname) ||
    PUBLIC_PREFIXES.some((prefix) => pathname.startsWith(prefix))
  ) {
    return NextResponse.next();
  }

  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  const verified = token ? await verifySessionToken(token) : null;

  if (!verified) {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized. Please login.', login_required: true },
        { status: 401 }
      );
    }

    const loginUrl = new URL('/login', req.url);
    const fullRedirect = pathname + (search || '');
    if (fullRedirect !== '/' && fullRedirect !== '/projects') {
      loginUrl.searchParams.set('redirect', fullRedirect);
    }
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
