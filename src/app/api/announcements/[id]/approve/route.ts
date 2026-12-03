import { NextRequest, NextResponse } from 'next/server';
import { isAdminOrSuperAdmin, requireAuth } from '@/lib/auth';
import { queryOne } from '@/lib/db';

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

  const updated = await queryOne(
    `UPDATE announcements
     SET status = $1,
         approved_by_id = $2,
         approved_by_name = $3,
         approved_at = CURRENT_TIMESTAMP
     WHERE id = $4
     RETURNING id, title, message, is_important, is_confidential, status, approved_at, created_at`,
    [nextStatus, user.id, user.name, announcementId]
  );

  if (!updated) {
    return NextResponse.json({ success: false, error: 'Announcement not found.' }, { status: 404 });
  }

  return NextResponse.json({
    success: true,
    announcement: updated,
  });
}
