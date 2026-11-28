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
  const decision = String(body.decision || '').trim();
  if (!projectId || !decision) {
    return NextResponse.json({ success: false, error: 'Missing parameters' }, { status: 422 });
  }

  const remarks = body.review_remarks ?? body.remarks ?? null;
  if (remarks !== null) {
    await execute(
      `UPDATE projects SET review_decision = $1, evaluation_remarks = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3`,
      [decision, String(remarks), projectId]
    );
  } else {
    await execute(
      `UPDATE projects SET review_decision = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2`,
      [decision, projectId]
    );
  }

  const updates = await syncEvaluationTimeline(projectId, auth.user.name);
  return NextResponse.json({
    success: true,
    decision,
    review_remarks: remarks ? String(remarks) : null,
    updates,
  });
}
