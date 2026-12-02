import { NextRequest, NextResponse } from 'next/server';
import { isAdminOrSuperAdmin, isFaculty, requireAuth } from '@/lib/auth';
import { DEFAULT_EVALUATION_CRITERIA } from '@/lib/config';
import { execute, query, queryOne } from '@/lib/db';

export async function GET(req: NextRequest) {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;

  if (!isFaculty(auth.user) && !isAdminOrSuperAdmin(auth.user)) {
    return NextResponse.json(
      { success: false, error: 'Only Faculty and Admins can access project evaluation.' },
      { status: 403 }
    );
  }

  const rawQuery = (req.nextUrl.searchParams.get('project_id') || '').trim();
  if (!rawQuery) {
    return NextResponse.json({ success: false, error: 'Please enter a Project ID.' }, { status: 422 });
  }

  let projectRow: Record<string, unknown> | null = null;
  const numericMatch = rawQuery.match(/^(?:[a-zA-Z]+-)?(\d+)$/);
  if (/^\d+$/.test(rawQuery)) {
    projectRow = await queryOne(
      `SELECT * FROM projects WHERE id = $1 AND is_archived = FALSE LIMIT 1`,
      [Number(rawQuery)]
    );
  } else if (numericMatch) {
    const pid = Number(numericMatch[1]);
    projectRow = await queryOne(
      `SELECT * FROM projects WHERE id = $1 AND is_archived = FALSE LIMIT 1`,
      [pid]
    );
  }

  if (!projectRow) {
    projectRow = await queryOne(
      `SELECT * FROM projects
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

  let criteria = await query(
    `SELECT id, criterion_name, max_marks, sort_order
     FROM project_evaluation_criteria
     WHERE project_id = $1
     ORDER BY sort_order ASC, id ASC`,
    [projectId]
  );

  if (criteria.length === 0) {
    for (const c of DEFAULT_EVALUATION_CRITERIA) {
      await execute(
        `INSERT INTO project_evaluation_criteria (project_id, criterion_name, max_marks, marks_awarded, is_checked, sort_order)
         VALUES ($1, $2, $3, 0, TRUE, $4)`,
        [projectId, c.criterion_name, c.max_marks, c.sort_order]
      );
    }
    criteria = await query(
      `SELECT id, criterion_name, max_marks, sort_order
       FROM project_evaluation_criteria
       WHERE project_id = $1
       ORDER BY sort_order ASC, id ASC`,
      [projectId]
    );
  }

  const myEvaluation = await queryOne(
    `SELECT id, total_score, remarks, review_decision, scores_json, evaluated_at
     FROM evaluations
     WHERE project_id = $1 AND evaluator_id = $2 AND review_stage = 'Presentation'
     LIMIT 1`,
    [projectId, auth.user.id]
  );

  const pitchDoc = await queryOne<{ original_name: string; stored_filename: string }>(
    `SELECT original_name, stored_filename
     FROM registration_documents
     WHERE project_id = $1
     ORDER BY (CASE WHEN document_type = 'pitch_deck' THEN 0 ELSE 1 END), id DESC
     LIMIT 1`,
    [projectId]
  );

  return NextResponse.json({
    success: true,
    project: {
      id: projectId,
      code: String(projectRow.code || 'PR'),
      title: String(projectRow.title || ''),
      tagline: String(projectRow.tagline || ''),
      lead_name: String(projectRow.lead_name || ''),
      mentor_name: projectRow.mentor_name ? String(projectRow.mentor_name) : null,
      department: String(projectRow.department || ''),
      category: String(projectRow.category || ''),
      stage: String(projectRow.stage || ''),
      registration_reference: projectRow.registration_reference ? String(projectRow.registration_reference) : null,
      pitch_deck_file: pitchDoc?.original_name || String(projectRow.pitch_deck_file || ''),
      pitch_deck_url: pitchDoc?.stored_filename ? `/api/uploads/registrations/${pitchDoc.stored_filename}` : null,
    },
    criteria,
    my_evaluation: myEvaluation || null,
  });
}
