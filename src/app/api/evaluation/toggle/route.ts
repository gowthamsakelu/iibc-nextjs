import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { execute, queryOne } from '@/lib/db';
import { parseRequestBody } from '@/lib/request';

export async function POST(req: NextRequest) {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;

  const body = await parseRequestBody(req);
  const criterionId = Number(body.criterion_id || 0);
  const projectId = Number(body.project_id || 0);
  if (!criterionId || !projectId) {
    return NextResponse.json({ success: false, error: 'Missing parameters' }, { status: 422 });
  }

  const row = await queryOne<{ is_checked: boolean }>(
    `SELECT is_checked FROM project_evaluation_criteria WHERE id = $1 AND project_id = $2 LIMIT 1`,
    [criterionId, projectId]
  );
  if (!row) {
    return NextResponse.json({ success: false, error: 'Criterion not found' }, { status: 404 });
  }

  const nextChecked = !row.is_checked;
  await execute(
    `UPDATE project_evaluation_criteria SET is_checked = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2`,
    [nextChecked, criterionId]
  );

  return NextResponse.json({ success: true, is_checked: nextChecked ? 1 : 0 });
}
