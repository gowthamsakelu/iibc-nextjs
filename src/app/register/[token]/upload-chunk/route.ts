import { NextRequest, NextResponse } from 'next/server';
import { execute, queryOne } from '@/lib/db';

export const maxDuration = 60;

export async function POST(
  req: NextRequest,
  _context: { params: Promise<{ token: string }> }
) {
  try {
    const form = await req.formData();
    const registrationId = Number(form.get('registration_id') || 0);
    const storedFilename = String(form.get('stored_filename') || '').trim();
    const chunkFile = form.get('chunk');

    if (!registrationId || !storedFilename || !(chunkFile instanceof File)) {
      return NextResponse.json(
        { success: false, error: 'Invalid upload chunk parameters.' },
        { status: 400 }
      );
    }

    const doc = await queryOne<{ id: number }>(
      `SELECT id FROM registration_documents
       WHERE registration_id = $1 AND stored_filename = $2
       LIMIT 1`,
      [registrationId, storedFilename]
    );

    if (!doc) {
      return NextResponse.json(
        { success: false, error: 'Target registration document not found.' },
        { status: 404 }
      );
    }

    const chunkBuf = Buffer.from(await chunkFile.arrayBuffer());
    const chunkBase64 = chunkBuf.toString('base64');

    await execute(
      `UPDATE registration_documents
       SET file_data = COALESCE(file_data, '') || $1
       WHERE id = $2`,
      [chunkBase64, doc.id]
    );

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    console.error('Upload chunk error:', err);
    const msg = err instanceof Error ? err.message : 'Chunk upload failed';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
