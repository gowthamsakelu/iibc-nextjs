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
  const name = String(body.name || '').trim();
  const projectId = Number(body.project_id || 0);
  if (!memberId || !name) {
    return NextResponse.json({ success: false, error: 'Valid member ID and name are required' }, { status: 422 });
  }

  await execute(
    `UPDATE team_members SET
      name = $1,
      role = COALESCE($2, role),
      email = COALESCE($3, email),
      phone = COALESCE($4, phone),
      department = COALESCE($5, department),
      class = COALESCE($6, class),
      batch = COALESCE($7, batch),
      roll_number = COALESCE($8, roll_number),
      academic_year = COALESCE($9, academic_year),
      updated_at = CURRENT_TIMESTAMP
     WHERE id = $10`,
    [
      name,
      body.role ?? null,
      body.email ?? null,
      body.phone ?? null,
      body.department ?? null,
      body.class ?? null,
      body.batch ?? null,
      body.roll_number ?? null,
      body.academic_year ?? null,
      memberId,
    ]
  );

  const pid = projectId || 0;
  const team = pid ? await query(`SELECT * FROM team_members WHERE project_id = $1 ORDER BY is_lead DESC, id ASC`, [pid]) : [];
  const detail = pid ? await getProjectDetail(pid) : null;
  return NextResponse.json({ success: true, team, project: detail?.project });
}
