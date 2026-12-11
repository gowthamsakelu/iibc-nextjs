import { NextRequest, NextResponse } from 'next/server';
import { invalidateSessionUserCache, requirePermission } from '@/lib/auth';
import { parseRequestBody } from '@/lib/request';
import { updateUserPermissions } from '@/lib/services/users';

async function handlePerms(req: NextRequest, id: string) {
  const auth = await requirePermission('administration', 'user_roles', 'edit');
  if ('response' in auth) return auth.response;

  const body = await parseRequestBody(req);
  const permissions = body.permissions ?? body;
  const role = typeof body.role === 'string' ? body.role : undefined;

  const user = await updateUserPermissions(Number(id), permissions, role);
  if (!user) {
    return NextResponse.json({ success: false, error: 'User not found' }, { status: 422 });
  }
  invalidateSessionUserCache(Number(id));
  return NextResponse.json({
    success: true,
    message: 'Permissions updated successfully',
    user,
  });
}

export async function POST(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  return handlePerms(req, id);
}

export async function PATCH(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  return handlePerms(req, id);
}

export async function PUT(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  return handlePerms(req, id);
}
