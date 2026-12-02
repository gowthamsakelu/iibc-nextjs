import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { getRequestOrigin, parseRequestBody } from '@/lib/request';
import { createRegistrationLink, listRegistrationLinks } from '@/lib/services/registration';

export async function GET(req: NextRequest) {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;

  const links = await listRegistrationLinks(getRequestOrigin(req));
  return NextResponse.json({ success: true, links });
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;

  const body = await parseRequestBody(req);
  const res = await createRegistrationLink(body, auth.user.id, auth.user.name, getRequestOrigin(req));
  if (!res.ok) {
    return NextResponse.json({ success: false, error: res.error }, { status: 422 });
  }
  return NextResponse.json({ success: true, link: res.link, token: res.token }, { status: 201 });
}
