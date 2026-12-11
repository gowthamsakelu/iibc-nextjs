import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { query, queryOne } from '@/lib/db';
import { sendProjectMembersAlert } from '@/lib/mailer';
import { parseRequestBody } from '@/lib/request';

export async function POST(req: NextRequest) {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;

  const body = await parseRequestBody(req);
  const projectId = Number(body.project_id || 0);
  const title = String(body.title || '').trim();
  if (!projectId || !title) {
    return NextResponse.json({ success: false, error: 'Title and project are required' }, { status: 422 });
  }

  const row = await queryOne<{ id: number }>(
    `INSERT INTO project_updates (project_id, user_id, title, description, author, type, icon_type, color, created_at_formatted)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id`,
    [
      projectId,
      auth.user.id,
      title,
      String(body.description || ''),
      String(body.author || auth.user.name),
      String(body.type || 'Changes'),
      String(body.icon_type || 'document'),
      String(body.color || 'blue'),
      new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }),
    ]
  );

  const updateType = String(body.type || 'Changes');
  const updateDesc = String(body.description || '');
  const updateAuthor = String(body.author || auth.user.name);
  if (['Important', 'Approvals', 'Stages', 'Milestone'].includes(updateType) || body.notify_email === true) {
    void sendProjectMembersAlert(
      projectId,
      `AUM CRM — Project Update: ${title}`,
      title,
      `<p><strong>${updateAuthor}</strong> posted an update (${updateType}):</p>
       ${updateDesc ? `<p>${updateDesc.replace(/\n/g, '<br/>')}</p>` : ''}`,
      { includeStudents: true, includeFaculty: true }
    );
  }

  const updates = await query(`SELECT * FROM project_updates WHERE project_id = $1 ORDER BY id DESC`, [projectId]);
  return NextResponse.json({ success: true, id: row?.id, updates }, { status: 201 });
}
