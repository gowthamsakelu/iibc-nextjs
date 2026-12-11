import { NextRequest, NextResponse } from 'next/server';
import { isAdminOrSuperAdmin, isFaculty, requireAuth } from '@/lib/auth';
import { execute, queryOne } from '@/lib/db';
import { buildIibcEmailHtml, sendMailSafe } from '@/lib/mailer';
import { findActiveProjectByProjectId, getProjectDetail } from '@/lib/services/projects';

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

  const projectRow = await findActiveProjectByProjectId(rawQuery);

  if (!projectRow) {
    return NextResponse.json(
      { success: false, error: `No active project found matching ID "${rawQuery}".` },
      { status: 404 }
    );
  }

  const projectId = Number(projectRow.id);
  if (isFaculty(auth.user)) {
    const insertedAlloc = await queryOne<{ id: number }>(
      `INSERT INTO mentor_allocations (project_id, faculty_id, meeting_topic, scheduled_date, start_time, meeting_status)
       SELECT $1, $2, 'Project Lookup Allocation', CURRENT_DATE, CURRENT_TIME, 'Scheduled'
       WHERE NOT EXISTS (
         SELECT 1 FROM mentor_allocations WHERE project_id = $1 AND faculty_id = $2
       )
       RETURNING id`,
      [projectId, auth.user.id]
    ).catch((err) => {
      console.error('mentor_allocations insert failed:', err);
      return null;
    });
    if (insertedAlloc && auth.user.email && auth.user.email.includes('@')) {
      sendMailSafe({
        to: auth.user.email,
        subject: `AUM CRM — Project Added to Your Faculty Workspace`,
        html: buildIibcEmailHtml({
          title: 'Project Linked to Your Faculty Account',
          greeting: `Hello <strong>${auth.user.name}</strong>,`,
          bodyHtml: `<p>You have been linked to project <strong>${String(projectRow.title || `#${projectId}`)}</strong> (ID: <code>${String(projectRow.registration_reference || projectId)}</code>) for review and evaluation.</p>`,
        }),
      });
    }
  }

  const detail = await getProjectDetail(projectId, auth.user);
  if (!detail) {
    return NextResponse.json({ success: false, error: 'Project not found' }, { status: 404 });
  }

  return NextResponse.json({ success: true, ...detail });
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;

  if (!isFaculty(auth.user) && !isAdminOrSuperAdmin(auth.user)) {
    return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  }

  const projectId = Number(req.nextUrl.searchParams.get('project_id') || 0);
  if (projectId > 0) {
    await execute(
      `DELETE FROM mentor_allocations
       WHERE project_id = $1 AND faculty_id = $2 AND meeting_topic = 'Project Lookup Allocation'`,
      [projectId, auth.user.id]
    ).catch(() => {});
  } else {
    await execute(
      `DELETE FROM mentor_allocations
       WHERE faculty_id = $1 AND meeting_topic = 'Project Lookup Allocation'`,
      [auth.user.id]
    ).catch(() => {});
  }

  return NextResponse.json({ success: true });
}
