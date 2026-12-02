import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { getRequestOrigin, parseRequestBody } from '@/lib/request';
import { updateRegistrationLink } from '@/lib/services/registration';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;

  const { id } = await context.params;
  const body = await parseRequestBody(req);
  const link = await updateRegistrationLink(Number(id), body, getRequestOrigin(req));
  if (!link) {
    return NextResponse.json({ success: false, error: 'Registration link not found' }, { status: 422 });
  }
  return NextResponse.json({ success: true, link });
}
