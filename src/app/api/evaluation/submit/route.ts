import { NextRequest, NextResponse } from 'next/server';
import { isAdminOrSuperAdmin, isFaculty, requireAuth } from '@/lib/auth';
import { execute, query, queryOne } from '@/lib/db';
import { sendProjectMembersAlert } from '@/lib/mailer';
import { parseRequestBody } from '@/lib/request';

export async function POST(req: NextRequest) {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;

  if (!isFaculty(auth.user) && !isAdminOrSuperAdmin(auth.user)) {
    return NextResponse.json(
      { success: false, error: 'Only Faculty and Admins can submit evaluations.' },
      { status: 403 }
    );
  }

  const body = await parseRequestBody(req);
  const projectId = Number(body.project_id || 0);
  if (!projectId) {
    return NextResponse.json({ success: false, error: 'Project ID is required.' }, { status: 422 });
  }

  const project = await queryOne<{ id: number; title: string }>(
    `SELECT id, title FROM projects WHERE id = $1 LIMIT 1`,
    [projectId]
  );
  if (!project) {
    return NextResponse.json({ success: false, error: 'Project not found.' }, { status: 404 });
  }

  const rawScores = Array.isArray(body.scores) ? body.scores : [];
  const normalizedScores = rawScores.map((s: Record<string, unknown>) => {
    const maxMarks = Math.max(1, Number(s.max_marks || 10));
    const awarded = Math.max(0, Math.min(maxMarks, Math.round(Number(s.marks_awarded || 0))));
    return {
      criterion_id: Number(s.criterion_id || 0),
      criterion_name: String(s.criterion_name || 'Criterion'),
      max_marks: maxMarks,
      marks_awarded: awarded,
    };
  });

  const myTotalScore = normalizedScores.reduce((sum, s) => sum + s.marks_awarded, 0);
  const maxTotal = normalizedScores.reduce((sum, s) => sum + s.max_marks, 0) || 50;
  const remarks = String(body.remarks || '').trim();
  const reviewDecision = String(body.review_decision || 'Submitted').trim() || 'Submitted';

  await execute(
    `INSERT INTO evaluations (
      project_id, evaluator_id, evaluator_name, review_stage, review_decision,
      total_score, remarks, status, scores_json, evaluated_at, updated_at
    ) VALUES ($1, $2, $3, 'Presentation', $4, $5, $6, 'Submitted', $7::jsonb, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    ON CONFLICT (project_id, evaluator_id, review_stage)
    DO UPDATE SET
      evaluator_name = EXCLUDED.evaluator_name,
      review_decision = EXCLUDED.review_decision,
      total_score = EXCLUDED.total_score,
      remarks = EXCLUDED.remarks,
      status = 'Submitted',
      scores_json = EXCLUDED.scores_json,
      evaluated_at = CURRENT_TIMESTAMP,
      updated_at = CURRENT_TIMESTAMP`,
    [
      projectId,
      auth.user.id,
      auth.user.name,
      reviewDecision,
      myTotalScore,
      remarks,
      JSON.stringify(normalizedScores),
    ]
  );

  // Recompute average total_score across all submitted faculty evaluations
  const allEvals = await query<{
    id: number;
    evaluator_id: number;
    evaluator_name: string;
    total_score: number;
    remarks: string;
    review_decision: string;
    scores_json: unknown;
    evaluated_at: string;
  }>(
    `SELECT e.id, e.evaluator_id, COALESCE(e.evaluator_name, u.name, 'Faculty') AS evaluator_name,
            e.total_score, e.remarks, e.review_decision, e.scores_json, e.evaluated_at
     FROM evaluations e
     LEFT JOIN users u ON u.id = e.evaluator_id
     WHERE e.project_id = $1
     ORDER BY e.evaluated_at DESC`,
    [projectId]
  );

  const avgScore =
    allEvals.length > 0
      ? Math.round(allEvals.reduce((sum, ev) => sum + Number(ev.total_score || 0), 0) / allEvals.length)
      : myTotalScore;

  await execute(
    `UPDATE projects SET total_score = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2`,
    [avgScore, projectId]
  );

  const formattedTime = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });

  await execute(
    `INSERT INTO project_updates (project_id, user_id, title, description, author, type, icon_type, color, created_at_formatted)
     VALUES ($1, $2, 'Faculty Evaluation Submitted', $3, $4, 'Evaluation', 'star', 'purple', $5)`,
    [
      projectId,
      auth.user.id,
      `Evaluated with ${myTotalScore}/${maxTotal} marks${remarks ? ` — ${remarks}` : ''}`,
      auth.user.name,
      formattedTime,
    ]
  );

  void sendProjectMembersAlert(
    projectId,
    `AUM CRM — Project Evaluation Submitted: ${project.title}`,
    'Project Evaluation Submitted',
    `<p><strong>${auth.user.name}</strong> submitted an evaluation for <strong>${project.title}</strong>.</p>
     <p><strong>Score:</strong> ${myTotalScore} / ${maxTotal} (Project Average: ${avgScore} / ${maxTotal})</p>
     ${remarks ? `<p><strong>Remarks:</strong> ${remarks}</p>` : ''}`,
    { includeStudents: true, includeFaculty: true, includeAdmins: true }
  );

  return NextResponse.json({
    success: true,
    my_total_score: myTotalScore,
    max_total: maxTotal,
    project_total_score: avgScore,
    evaluations: allEvals,
  });
}
