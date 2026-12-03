import { NextRequest, NextResponse } from 'next/server';
import { isAdminOrSuperAdmin, requireAuth } from '@/lib/auth';
import { query } from '@/lib/db';

export async function GET(req: NextRequest) {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;
  if (!isAdminOrSuperAdmin(auth.user)) {
    return NextResponse.json({ success: false, error: 'Chat is restricted to Admin and Super Admin.' }, { status: 403 });
  }

  const projectId = Number(req.nextUrl.searchParams.get('project_id') || 0);
  const peerId = Number(req.nextUrl.searchParams.get('peer_id') || 0);

  if (projectId <= 0) {
    return NextResponse.json({ success: false, error: 'Invalid project ID' }, { status: 400 });
  }

  const rows =
    peerId !== 0
      ? await query(
          `SELECT id, project_id, sender_id, sender_name, receiver_id, receiver_name, message, audio_url, audio_duration, created_at
           FROM admin_project_discussions
           WHERE project_id = $1
             AND ((sender_id = $2 AND receiver_id = $3) OR (sender_id = $3 AND receiver_id = $2))
           ORDER BY id ASC`,
          [projectId, auth.user.id, peerId]
        )
      : await query(
          `SELECT id, project_id, sender_id, sender_name, receiver_id, receiver_name, message, audio_url, audio_duration, created_at
           FROM admin_project_discussions
           WHERE project_id = $1
           ORDER BY id ASC`,
          [projectId]
        );

  const messages = rows.map((m) => ({
    ...m,
    time_str: new Date(String(m.created_at || Date.now())).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    }),
    is_mine: Number(m.sender_id) === auth.user.id,
  }));

  return NextResponse.json({
    success: true,
    project_id: projectId,
    peer_id: peerId,
    messages,
  });
}
