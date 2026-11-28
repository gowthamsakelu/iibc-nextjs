import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { getRegistrationLinkByTokenOrId } from '@/lib/services/registration';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;

  const { token } = await context.params;
  const link = await getRegistrationLinkByTokenOrId(token, req.nextUrl.origin);
  if (!link) {
    return NextResponse.json({ success: false, error: 'Registration link not found' }, { status: 404 });
  }
  return NextResponse.json({ success: true, link });
}
