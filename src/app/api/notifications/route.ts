import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { query } from '@/lib/db';

export async function GET() {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;

  const notifications = await query(
    `SELECT * FROM notifications ORDER BY id DESC LIMIT 50`
  );
  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return NextResponse.json({
    success: true,
    notifications,
    unread_count: unreadCount,
  });
}
