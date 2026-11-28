import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { execute, queryOne } from '@/lib/db';
import { parseRequestBody } from '@/lib/request';
import { syncEvaluationTimeline } from '@/lib/services/projects';

export async function POST(req: NextRequest) {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;

  const body = await parseRequestBody(req);
  const criterionId = Number(body.criterion_id || 0);
  const projectId = Number(body.project_id || 0);
  if (!criterionId || !projectId) {
    return NextResponse.json({ success: false, error: 'Missing parameters' }, { status: 422 });
  }

  const crit = await queryOne<{ max_marks: number }>(
    `SELECT max_marks FROM project_evaluation_criteria WHERE id = $1 AND project_id = $2 LIMIT 1`,
    [criterionId, projectId]
  );
  if (!crit) {
    return NextResponse.json({ success: false, error: 'Criterion or project not found' }, { status: 404 });
  }

  const awarded = Math.max(0, Math.min(Number(crit.max_marks || 10), Number(body.marks_awarded || 0)));
  await execute(
    `UPDATE project_evaluation_criteria SET marks_awarded = $1, is_checked = TRUE, updated_at = CURRENT_TIMESTAMP WHERE id = $2`,
    [awarded, criterionId]
  );

  const updates = await syncEvaluationTimeline(projectId, auth.user.name);
  const proj = await queryOne<{ total_score: number }>(`SELECT total_score FROM projects WHERE id = $1`, [projectId]);

  return NextResponse.json({
    success: true,
    criterion_id: criterionId,
    marks_awarded: awarded,
    total_score: proj?.total_score ?? 0,
    updates,
  });
}
