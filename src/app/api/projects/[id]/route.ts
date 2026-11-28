import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, requirePermission } from '@/lib/auth';
import { execute } from '@/lib/db';
import { parseRequestBody } from '@/lib/request';
import { getProjectDetail, updateProjectFields } from '@/lib/services/projects';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;

  const { id } = await context.params;
  const detail = await getProjectDetail(Number(id));
  if (!detail) {
    return NextResponse.json({ success: false, error: 'Project not found' }, { status: 404 });
  }
  return NextResponse.json({ success: true, ...detail });
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;

  const { id } = await context.params;
  const body = await parseRequestBody(req);
  const project = await updateProjectFields(Number(id), body);
  if (!project) {
    return NextResponse.json({ success: false, error: 'Project not found' }, { status: 400 });
  }
  return NextResponse.json({ success: true, project });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requirePermission('projects', 'project_applications', 'delete');
  if ('response' in auth) return auth.response;

  const { id } = await context.params;
  const count = await execute(`DELETE FROM projects WHERE id = $1`, [Number(id)]);
  return NextResponse.json({ success: count > 0 });
}
