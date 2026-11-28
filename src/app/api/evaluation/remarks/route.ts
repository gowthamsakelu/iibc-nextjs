import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { execute } from '@/lib/db';
import { parseRequestBody } from '@/lib/request';
import { syncEvaluationTimeline } from '@/lib/services/projects';

export async function POST(req: NextRequest) {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;

  const body = await parseRequestBody(req);
  const projectId = Number(body.project_id || 0);
  if (!projectId) {
    return NextResponse.json({ success: false, error: 'Missing project id' }, { status: 422 });
  }

  const projectNote = String(body.project_note ?? body.remarks ?? '');
  const remarks = String(body.remarks ?? body.project_note ?? '');

  await execute(
    `UPDATE projects SET project_note = $1, evaluation_remarks = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3`,
    [projectNote, remarks, projectId]
  );

  const updates = await syncEvaluationTimeline(projectId, auth.user.name);
  return NextResponse.json({
    success: true,
    remarks,
    project_note: projectNote,
    updates,
  });
}
