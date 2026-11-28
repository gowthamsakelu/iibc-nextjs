import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { queryOne } from '@/lib/db';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ filename: string }> }
) {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;

  const { filename } = await context.params;
  const safeName = filename.split('/').pop() || '';
  const row = await queryOne<{ audio_data: string | null; audio_mime: string | null }>(
    `SELECT audio_data, audio_mime FROM admin_project_discussions WHERE audio_url LIKE $1 LIMIT 1`,
    [`%/${safeName}`]
  );

  if (!row || !row.audio_data) {
    return NextResponse.json({ error: 'Audio not found' }, { status: 404 });
  }

  const buf = Buffer.from(row.audio_data, 'base64');
  return new NextResponse(buf, {
    status: 200,
    headers: {
      'Content-Type': row.audio_mime || 'audio/webm',
      'Content-Length': String(buf.length),
      'Cache-Control': 'private, max-age=86400',
    },
  });
}
