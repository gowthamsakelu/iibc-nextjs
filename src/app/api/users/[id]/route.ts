import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, requirePermission } from '@/lib/auth';
import { parseRequestBody } from '@/lib/request';
import { deleteUserById, getUserById, getUserCounts, updateUser } from '@/lib/services/users';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;

  const { id } = await context.params;
  const user = await getUserById(Number(id));
  if (!user) {
    return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
  }
  return NextResponse.json({ success: true, user });
}

async function handleUpdate(req: NextRequest, id: string) {
  const auth = await requirePermission('administration', 'user_roles', 'edit');
  if ('response' in auth) return auth.response;

  const body = await parseRequestBody(req);
  const res = await updateUser(Number(id), body);
  if (!res.ok) {
    return NextResponse.json({ success: false, error: res.error }, { status: 422 });
  }
  const counts = await getUserCounts();
  return NextResponse.json({ success: true, user: res.user, counts });
}

export async function POST(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  return handleUpdate(req, id);
}

export async function PUT(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  return handleUpdate(req, id);
}

export async function PATCH(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  return handleUpdate(req, id);
}

export async function DELETE(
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
  const counts = await getUserCounts();
  return NextResponse.json({ success: true, message: 'User deleted successfully', counts });
}
