import { NextRequest, NextResponse } from 'next/server';
import { invalidateSessionUserCache, requirePermission } from '@/lib/auth';
import { parseRequestBody } from '@/lib/request';
import { getUserCounts, updateUser } from '@/lib/services/users';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requirePermission('administration', 'user_roles', 'edit');
  if ('response' in auth) return auth.response;

  const { id } = await context.params;
  const body = await parseRequestBody(req);
  const res = await updateUser(Number(id), body);
  if (!res.ok) {
    return NextResponse.json({ success: false, error: res.error }, { status: 422 });
  }
  invalidateSessionUserCache(Number(id));
  const counts = await getUserCounts();
  return NextResponse.json({ success: true, user: res.user, counts });
}
