import { NextRequest, NextResponse } from 'next/server';
import { isAdminOrSuperAdmin, requireAuth } from '@/lib/auth';
import { queryOne } from '@/lib/db';

export async function POST(req: NextRequest) {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;
  if (!isAdminOrSuperAdmin(auth.user)) {
    return NextResponse.json({ success: false, error: 'Chat is restricted to Admin and Super Admin.' }, { status: 403 });
  }

  const ct = (req.headers.get('content-type') || '').toLowerCase();
  let projectId = 0;
  let receiverId = 0;
  let message = '';
  let audioDuration = 0;
  let audioData: string | null = null;
  let audioMime = 'audio/webm';
  let audioExt = 'webm';

  if (ct.includes('application/json')) {
    const body = await req.json().catch(() => ({}));
    projectId = Number(body.project_id || 0);
    receiverId = Number(body.receiver_id || 0);
    message = String(body.message || '').trim();
    audioDuration = Number(body.audio_duration || 0);

    if (typeof body.audio_base64 === 'string' && body.audio_base64.trim()) {
      const raw = body.audio_base64.trim();
      const match = raw.match(/^data:(audio\/[a-zA-Z0-9.+-]+)(?:;codecs=[^;]+)?;base64,(.+)$/);
      if (match) {
        audioMime = match[1];
        audioData = match[2];
        audioExt = audioMime.split('/')[1]?.split(';')[0] || 'webm';
      } else {
        audioData = raw;
      }
    }
  } else {
    const form = await req.formData().catch(() => null);
    if (form) {
      projectId = Number(form.get('project_id') || 0);
      receiverId = Number(form.get('receiver_id') || 0);
      message = String(form.get('message') || '').trim();
      audioDuration = Number(form.get('audio_duration') || 0);
      const audioFile = form.get('audio');
      if (audioFile instanceof File && audioFile.size > 0) {
        if (audioFile.size > 15 * 1024 * 1024) {
          return NextResponse.json({ success: false, error: 'Audio exceeds 15 MB limit' }, { status: 422 });
        }
        const buf = Buffer.from(await audioFile.arrayBuffer());
        audioData = buf.toString('base64');
        audioMime = audioFile.type || 'audio/webm';
        audioExt = (audioFile.name.split('.').pop() || 'webm').toLowerCase();
      }
    }
  }

  if (projectId <= 0 || receiverId === 0) {
    return NextResponse.json({ success: false, error: 'Project and recipient are required' }, { status: 422 });
  }
  if (!message && !audioData) {
    return NextResponse.json({ success: false, error: 'Message or voice note is required' }, { status: 422 });
  }

  const VIRTUAL_CHANNELS: Record<number, string> = {
    [-101]: 'Shree Sunil Rane',
    [-102]: 'Rane Sir',
    [-103]: 'Finance & Funding',
    [-104]: 'Operations',
    [-105]: 'IIBC',
    [-106]: 'Anand Barai (IIBC)',
    [-107]: 'Sudhakar Jadhav (T&PO)',
  };

  const receiver =
    receiverId < 0 && VIRTUAL_CHANNELS[receiverId]
      ? { id: receiverId, name: VIRTUAL_CHANNELS[receiverId] }
      : await queryOne<{ id: number; name: string }>(
          `SELECT id, name FROM users WHERE id = $1 LIMIT 1`,
          [receiverId]
        );
  if (!receiver) {
    return NextResponse.json({ success: false, error: 'Recipient not found' }, { status: 404 });
  }

  const filename = audioData ? `admin_chat_${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${audioExt}` : null;
  const audioUrl = filename ? `/storage/uploads/voice_notes/${filename}` : null;

  const saved = await queryOne(
    `INSERT INTO admin_project_discussions (
      project_id, sender_id, sender_name, receiver_id, receiver_name,
      message, audio_url, audio_data, audio_mime, audio_duration
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
    RETURNING id, project_id, sender_id, sender_name, receiver_id, receiver_name, message, audio_url, audio_duration, created_at`,
    [
      projectId,
      auth.user.id,
      auth.user.name,
      receiver.id,
      receiver.name,
      message,
      audioUrl,
      audioData,
      audioMime,
      audioDuration,
    ]
  );

  return NextResponse.json({
    success: true,
    message: {
      ...saved,
      time_str: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      is_mine: true,
    },
  });
}
