import { NextRequest, NextResponse } from 'next/server';
import { isAdminOrSuperAdmin, isFaculty, requireAuth } from '@/lib/auth';
import { execute, queryOne } from '@/lib/db';
import { getProjectDetail } from '@/lib/services/projects';

export async function GET(req: NextRequest) {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;

  if (!isFaculty(auth.user) && !isAdminOrSuperAdmin(auth.user)) {
    return NextResponse.json(
      { success: false, error: 'Only Faculty and Admins can look up projects by ID.' },
      { status: 403 }
    );
  }

  const rawQuery = (req.nextUrl.searchParams.get('project_id') || '').trim();
  if (!rawQuery) {
    return NextResponse.json({ success: false, error: 'Please enter a Project ID.' }, { status: 422 });
  }

  const digitsMatch = rawQuery.match(/(\d{4,})$/) || rawQuery.match(/^(\d+)$/);
  const digits = digitsMatch ? digitsMatch[1] : '';

  let projectRow: { id: number } | null = null;

  if (digits) {
    const padded = digits.padStart(6, '0');
    projectRow = await queryOne<{ id: number }>(
      `SELECT id FROM projects
       WHERE is_archived = FALSE
         AND (
           LOWER(TRIM(COALESCE(registration_reference, ''))) = LOWER(TRIM($1))
           OR REGEXP_REPLACE(COALESCE(registration_reference, ''), '[^0-9]', '', 'g') = $2
           OR COALESCE(registration_reference, '') LIKE '%' || $2
           OR id = $3
         )
       ORDER BY id DESC
       LIMIT 1`,
      [rawQuery, padded, Number(digits)]
    );
  }

  if (!projectRow) {
    projectRow = await queryOne<{ id: number }>(
      `SELECT id FROM projects
       WHERE is_archived = FALSE
         AND (
           LOWER(TRIM(COALESCE(registration_reference, ''))) = LOWER(TRIM($1))
           OR LOWER(TRIM(code || '-' || id::text)) = LOWER(TRIM($1))
           OR LOWER(TRIM(code)) = LOWER(TRIM($1))
         )
       ORDER BY id DESC
       LIMIT 1`,
      [rawQuery]
    );
  }

  if (!projectRow) {
    return NextResponse.json(
      { success: false, error: `No active project found matching ID "${rawQuery}".` },
      { status: 404 }
    );
  }

  const projectId = Number(projectRow.id);
  if (isFaculty(auth.user)) {
    await execute(
      `INSERT INTO mentor_allocations (project_id, faculty_id)
       SELECT $1, $2
       WHERE NOT EXISTS (
         SELECT 1 FROM mentor_allocations WHERE project_id = $1 AND faculty_id = $2
       )`,
      [projectId, auth.user.id]
    ).catch(() => {});
  }

  const detail = await getProjectDetail(projectId, auth.user);
  if (!detail) {
    return NextResponse.json({ success: false, error: 'Project not found' }, { status: 404 });
  }

  return NextResponse.json({ success: true, ...detail });
}
