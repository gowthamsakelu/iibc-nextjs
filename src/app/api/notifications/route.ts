import { NextResponse } from 'next/server';
import { isFaculty, isStudent, requireAuth } from '@/lib/auth';
import { query } from '@/lib/db';

export async function GET() {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;

  const user = auth.user;
  const roleGroupFilter = isStudent(user)
    ? `AND COALESCE(target_group, 'all') IN ('all', 'students')`
    : isFaculty(user)
      ? `AND COALESCE(target_group, 'all') IN ('all', 'faculty', 'council')`
      : '';

  const [announcementRows, notificationRows] = await Promise.all([
    query(
      `SELECT id, title, message, is_important, is_confidential, target_group, created_at
       FROM announcements
       WHERE status = 'Approved' ${roleGroupFilter}
       ORDER BY id DESC
       LIMIT 30`
    ).catch(() => []),
    query(`SELECT * FROM notifications ORDER BY id DESC LIMIT 50`),
  ]);

  const announcementNotifications = announcementRows.map((a) => ({
    id: `ann_${a.id}`,
    title: String(a.title || 'Announcement'),
    message: String(a.message || ''),
    type: a.is_important ? 'Important' : 'Announcement',
    is_important: Boolean(a.is_important),
    is_confidential: a.is_confidential !== false,
    is_read: false,
    created_at: a.created_at,
  }));

  const notifications = [...announcementNotifications, ...notificationRows];
  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return NextResponse.json({
    success: true,
    notifications,
    unread_count: unreadCount,
  });
}
