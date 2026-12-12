import { NextRequest, NextResponse } from 'next/server';
import { isPfCommittee, requireAuth } from '@/lib/auth';
import { execute, queryOne } from '@/lib/db';
import { parseRequestBody } from '@/lib/request';
import { sendProjectMembersAlert } from '@/lib/mailer';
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
  const decLower = decision.toLowerCase().replace(/\s+/g, ' ').trim();
  let nextStage: string | null = null;
  let nextColor: string | null = null;
  if (decLower === 'rejected' || decLower === 'not approved') {
    nextStage = 'Rejected';
    nextColor = 'red';
  } else if (decLower === 'idea not validate' || decLower === 'idea not validated') {
    nextStage = 'Idea Not Validate';
    nextColor = 'red';
  } else if (decLower === 'talk to mentor') {
    nextStage = 'Talk to Mentor';
    nextColor = 'amber';
  } else if (decLower === 'pre-incubation' || decLower === 'pre - incubation') {
    nextStage = 'Pre-Incubation';
    nextColor = 'blue';
  } else if (decLower === 'incubation') {
    nextStage = 'Incubation';
    nextColor = 'emerald';
  } else if (decLower === 'approved') {
    nextStage = 'Approved';
    nextColor = 'emerald';
  } else if (
    decLower === 're - evaluation' ||
    decLower === 're-evaluation' ||
    decLower === 'need revision' ||
    decLower === 'needs revision'
  ) {
    if (isPfCommittee(auth.user)) {
      nextStage = 'PFC (Preview)';
      nextColor = 'amber';
    } else {
      nextStage = 'Re-Evaluation';
      nextColor = 'amber';
    }
  } else if (
    decLower === 'to chancellor sir' ||
    decLower === 'shift to chancellor sir' ||
    decLower === 'shiftto chancellor sir' ||
    decLower === 'chancellor sir'
  ) {
    nextStage = 'Chancellor Sir';
    nextColor = 'emerald';
  } else if (
    decLower === 'pf presentation' ||
    decLower === 'approval for project friday presentation' ||
    decLower === 'recommended for approval'
  ) {
    nextStage = 'PF Presentation';
    nextColor = 'purple';
  }

  if (remarks !== null && nextStage) {
    await execute(
      `UPDATE projects SET review_decision = $1, evaluation_remarks = $2, stage = $3, stage_badge_color = $4, updated_at = CURRENT_TIMESTAMP WHERE id = $5`,
      [decision, String(remarks), nextStage, nextColor, projectId]
    );
  } else if (remarks !== null) {
    await execute(
      `UPDATE projects SET review_decision = $1, evaluation_remarks = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3`,
      [decision, String(remarks), projectId]
    );
  } else if (nextStage) {
    await execute(
      `UPDATE projects SET review_decision = $1, stage = $2, stage_badge_color = $3, updated_at = CURRENT_TIMESTAMP WHERE id = $4`,
      [decision, nextStage, nextColor, projectId]
    );
  } else {
    await execute(
      `UPDATE projects SET review_decision = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2`,
      [decision, projectId]
    );
  }

  const updates = await syncEvaluationTimeline(projectId, auth.user.name);
  void sendProjectMembersAlert(
    projectId,
    `AUM CRM — Project Update: ${nextStage || decision}`,
    `Project Stage Updated — ${nextStage || decision}`,
    `<p>Your project status has been updated by <strong>${auth.user.name}</strong>.</p>
     <p><strong>Decision / Stage:</strong> ${decision}${nextStage ? ` (${nextStage})` : ''}</p>
     ${remarks ? `<p><strong>Evaluator Remarks:</strong> ${String(remarks)}</p>` : ''}`,
    { includeStudents: true, includeFaculty: true }
  );
  return NextResponse.json({
    success: true,
    decision,
    stage: nextStage,
    review_remarks: remarks ? String(remarks) : null,
    updates,
  });
}
