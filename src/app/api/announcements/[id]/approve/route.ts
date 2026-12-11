import { NextRequest, NextResponse } from 'next/server';
import { isAdminOrSuperAdmin, requireAuth } from '@/lib/auth';
import { query, queryOne } from '@/lib/db';
import { sendBulkNotificationEmails } from '@/lib/mailer';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;

  const user = auth.user;
  const isSudhakar = String(user.name || '').toLowerCase().includes('sudhakar');
  if (!isAdminOrSuperAdmin(user) && !isSudhakar) {
    return NextResponse.json(
      { success: false, error: 'Only Admin / Sudhakar Sir can approve announcements.' },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  const announcementId = Number(id || 0);
  if (announcementId <= 0) {
    return NextResponse.json({ success: false, error: 'Invalid announcement ID.' }, { status: 400 });
  }

  const body = await req.json().catch(() => ({}));
  const decision = String(body.decision || 'approve').toLowerCase();
  const nextStatus = decision === 'reject' ? 'Rejected' : 'Approved';

  const updated = await queryOne<{
    id: number;
    title: string;
    message: string;
    is_important: boolean;
    is_confidential: boolean;
    target_group: string | null;
    deadline: string | null;
    status: string;
    approved_at: string;
    created_at: string;
  }>(
    `UPDATE announcements
     SET status = $1,
         approved_by_id = $2,
         approved_by_name = $3,
         approved_at = CURRENT_TIMESTAMP
     WHERE id = $4
     RETURNING id, title, message, is_important, is_confidential, target_group, deadline, status, approved_at, created_at`,
    [nextStatus, user.id, user.name, announcementId]
  );

  if (!updated) {
    return NextResponse.json({ success: false, error: 'Announcement not found.' }, { status: 404 });
  }

  if (nextStatus === 'Approved') {
    const targetGroup = String(updated.target_group || 'all').toLowerCase();
    const roleClause =
      targetGroup === 'students'
        ? `AND LOWER(TRIM(COALESCE(role, ''))) = 'student'`
        : targetGroup === 'faculty'
          ? `AND LOWER(TRIM(COALESCE(role, ''))) IN ('faculty', 'mentor')`
          : '';
    query<{ email: string }>(
      `SELECT DISTINCT LOWER(TRIM(email)) AS email FROM users WHERE COALESCE(status, 'Active') = 'Active' AND COALESCE(TRIM(email), '') <> '' ${roleClause} LIMIT 500`
    )
      .then((rows) => {
        if (rows.length === 0) return;
        void sendBulkNotificationEmails({
          recipients: rows.map((r) => r.email),
          subject: `${updated.is_important ? '[Important] ' : ''}AUM CRM Announcement: ${updated.title}`,
          title: updated.title,
          bodyHtml: `<p>${String(updated.message || '').replace(/\n/g, '<br/>')}</p>${updated.deadline ? `<p style="color:#B91C1C;font-weight:700;">Deadline: ${updated.deadline}</p>` : ''}`,
        });
      })
      .catch(() => {});
  }

  return NextResponse.json({
    success: true,
    announcement: updated,
  });
}
