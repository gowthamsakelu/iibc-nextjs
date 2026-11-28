import { NextRequest, NextResponse } from 'next/server';
import { requirePermission } from '@/lib/auth';
import { parseRequestBody } from '@/lib/request';
import { createUser, getUserCounts, listUsers } from '@/lib/services/users';

export async function GET(req: NextRequest) {
  const auth = await requirePermission('administration', 'user_roles', 'view');
  if ('response' in auth) return auth.response;

  const role = req.nextUrl.searchParams.get('role') || 'All';
  const search = req.nextUrl.searchParams.get('search') || '';
  const [users, counts] = await Promise.all([listUsers(role, search), getUserCounts()]);

  return NextResponse.json({ success: true, users, counts });
}

export async function POST(req: NextRequest) {
  const auth = await requirePermission('administration', 'user_roles', 'add');
  if ('response' in auth) return auth.response;

  const body = await parseRequestBody(req);
  const res = await createUser(body);
  if (!res.ok) {
    return NextResponse.json({ success: false, errors: res.errors }, { status: 422 });
  }
  const counts = await getUserCounts();
  return NextResponse.json({ success: true, user: res.user, counts }, { status: 201 });
}
