import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { sendFacultyAssignmentAlert, sendProjectMembersAlert } from '@/lib/mailer';
import { parseRequestBody } from '@/lib/request';
import { updateProjectFields } from '@/lib/services/projects';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;

  const { id } = await context.params;
  const projectId = Number(id);
  const body = await parseRequestBody(req);
  const project = await updateProjectFields(projectId, body);
  if (!project) {
    return NextResponse.json({ success: false, error: 'Project not found' }, { status: 400 });
  }

  if (body.mentor_name) {
    void sendFacultyAssignmentAlert({
      facultyNames: [String(body.mentor_name)],
      projectId,
      projectTitle: project.title,
      projectRef: project.registration_reference,
      roleLabel: 'Faculty Mentor',
      assignedBy: auth.user.name,
    });
  }
  if (body.class_teacher) {
    void sendFacultyAssignmentAlert({
      facultyNames: [String(body.class_teacher)],
      projectId,
      projectTitle: project.title,
      projectRef: project.registration_reference,
      roleLabel: 'Class Teacher',
      assignedBy: auth.user.name,
    });
  }
  if (body.stage || body.approval_status) {
    const statusText = String(body.stage || body.approval_status);
    void sendProjectMembersAlert(
      projectId,
      `AUM CRM — Project Status Updated: ${statusText}`,
      `Project Status Updated — ${statusText}`,
      `<p>Your project status has been updated to <strong>${statusText}</strong> by <strong>${auth.user.name}</strong>.</p>`,
      { includeStudents: true, includeFaculty: true }
    );
  }

  return NextResponse.json({ success: true, project });
}
