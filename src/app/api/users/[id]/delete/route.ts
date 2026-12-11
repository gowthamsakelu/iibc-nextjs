import { NextRequest, NextResponse } from 'next/server';
import { invalidateSessionUserCache, requirePermission } from '@/lib/auth';
import { deleteUserById, getUserCounts } from '@/lib/services/users';

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requirePermission('administration', 'user_roles', 'delete');
  if ('response' in auth) return auth.response;

  const { id } = await context.params;
  const res = await deleteUserById(Number(id), auth.user.id);
  if (!res.ok) {
    return NextResponse.json({ success: false, error: res.error }, { status: res.status });
  }
  invalidateSessionUserCache(Number(id));
  const counts = await getUserCounts();
  return NextResponse.json({ success: true, message: 'User deleted successfully', counts });
}
