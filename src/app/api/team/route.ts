import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { execute, query, queryOne } from '@/lib/db';
import { parseRequestBody } from '@/lib/request';
import { findActiveProjectForStudent, getProjectDetail } from '@/lib/services/projects';

export async function POST(req: NextRequest) {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;

  const body = await parseRequestBody(req);
  const projectId = Number(body.project_id || 0);
  const name = String(body.name || '').trim();
  if (!projectId || !name) {
    return NextResponse.json({ success: false, error: 'Name and project are required' }, { status: 422 });
  }

  const colors = ['blue', 'purple', 'green', 'amber', 'sky'];
  const memberEmail = body.email ? String(body.email).trim() : '';
  const memberStudentId = body.student_id ? String(body.student_id).trim() : '';
  const memberRoll = body.roll_number ? String(body.roll_number).trim() : '';
  const matchedUser =
    memberEmail || memberStudentId || memberRoll
      ? await queryOne<{ id: number }>(
          `SELECT id FROM users
           WHERE ($1 <> '' AND LOWER(TRIM(email)) = LOWER($1))
              OR ($2 <> '' AND LOWER(TRIM(COALESCE(emp_id, ''))) = LOWER($2))
              OR ($3 <> '' AND LOWER(TRIM(COALESCE(emp_id, ''))) = LOWER($3))
           LIMIT 1`,
          [memberEmail, memberStudentId, memberRoll]
        ).catch(() => null)
      : null;

  const activeOther = await findActiveProjectForStudent(
    {
      userId: matchedUser?.id || null,
      email: memberEmail,
      studentId: memberStudentId,
      rollNumber: memberRoll,
      name,
    },
    projectId
  );
  if (activeOther) {
    return NextResponse.json(
      {
        success: false,
        error: `${name} is already enrolled in an active project ("${activeOther.title}"). A student can enroll in another project only after completing their current project.`,
      },
      { status: 422 }
    );
  }

  const row = await queryOne<{ id: number }>(
    `INSERT INTO team_members (
      project_id, user_id, name, role, email, phone, department, class, batch, roll_number,
      student_id, academic_year, avatar_img, avatar_color, academic_rank, cgpa,
      area_of_interest, projects_done, skills
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)
    RETURNING id`,
    [
      projectId,
      matchedUser?.id || null,
      name,
      String(body.role || 'Team Member'),
      memberEmail || null,
      body.phone ? String(body.phone) : null,
      body.department ? String(body.department) : null,
      body.class ? String(body.class) : null,
      body.batch ? String(body.batch) : null,
      body.roll_number ? String(body.roll_number) : null,
      body.student_id ? String(body.student_id) : null,
      body.academic_year ? String(body.academic_year) : null,
      body.avatar_img ? String(body.avatar_img) : null,
      String(body.avatar_color || colors[Math.floor(Math.random() * colors.length)]),
      body.academic_rank ? String(body.academic_rank) : null,
      body.cgpa ? String(body.cgpa) : null,
      body.area_of_interest ? String(body.area_of_interest) : null,
      body.projects_done ? String(body.projects_done) : null,
      body.skills ? String(body.skills) : null,
    ]
  );

  const team = await query(`SELECT * FROM team_members WHERE project_id = $1 ORDER BY is_lead DESC, id ASC`, [projectId]);
  await execute(`UPDATE projects SET team_size = $1 WHERE id = $2`, [team.length, projectId]);
  const detail = await getProjectDetail(projectId);

  return NextResponse.json({ success: true, id: row?.id, team, project: detail?.project }, { status: 201 });
}
