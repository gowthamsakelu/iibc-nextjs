import { NextRequest, NextResponse } from 'next/server';
import { isStudent, requireAuth, requirePermission } from '@/lib/auth';
import { execute } from '@/lib/db';
import { parseRequestBody } from '@/lib/request';
import { getProjectDetail, updateProjectFields, userCanAccessProject } from '@/lib/services/projects';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;

  const { id } = await context.params;
  const projectId = Number(id);
  const [canAccess, detail] = await Promise.all([
    userCanAccessProject(auth.user, projectId),
    getProjectDetail(projectId, auth.user),
  ]);
  if (!canAccess) {
    return NextResponse.json({ success: false, error: 'Forbidden: You do not have access to this project.' }, { status: 403 });
  }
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
  const projectId = Number(id);
  const canAccess = await userCanAccessProject(auth.user, projectId);
  if (!canAccess) {
    return NextResponse.json({ success: false, error: 'Forbidden: You do not have access to this project.' }, { status: 403 });
  }

  const body = await parseRequestBody(req);
  if (isStudent(auth.user)) {
    delete body.mentor_name;
    delete body.total_score;
    delete body.review_decision;
    delete body.funding_amount;
    delete body.allotted_assets;
    delete body.evaluation_remarks;
    delete body.project_note;
  }
  const project = await updateProjectFields(projectId, body);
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
