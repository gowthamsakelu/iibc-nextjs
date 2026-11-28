import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { execute, query } from '@/lib/db';
import { parseRequestBody } from '@/lib/request';
import { getProjectDetail } from '@/lib/services/projects';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;

  const { id } = await context.params;
  const memberId = Number(id);
  const body = await parseRequestBody(req);
  const projectId = Number(body.project_id || 0);
  if (!memberId || !projectId) {
    return NextResponse.json({ success: false, error: 'Missing parameters' }, { status: 422 });
  }

  await execute(`DELETE FROM team_members WHERE id = $1 AND project_id = $2`, [memberId, projectId]);
  const team = await query(`SELECT * FROM team_members WHERE project_id = $1 ORDER BY is_lead DESC, id ASC`, [projectId]);
  await execute(`UPDATE projects SET team_size = $1 WHERE id = $2`, [Math.max(1, team.length), projectId]);
  const detail = await getProjectDetail(projectId);

  return NextResponse.json({ success: true, team, project: detail?.project });
}
