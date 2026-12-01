import { NextRequest, NextResponse } from 'next/server';
import { queryOne } from '@/lib/db';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ filename: string }> }
) {
  const { filename } = await context.params;
  const safeName = filename.split('/').pop() || '';
  const row = await queryOne<{
    original_name: string;
    mime_type: string | null;
    file_data: string | null;
  }>(
    `SELECT original_name, mime_type, file_data FROM registration_documents WHERE stored_filename = $1 LIMIT 1`,
    [safeName]
  );

  if (!row || !row.file_data) {
    return NextResponse.json({ error: 'Document not found' }, { status: 404 });
  }

  const isPdf =
    safeName.toLowerCase().endsWith('.pdf') ||
    row.original_name.toLowerCase().endsWith('.pdf') ||
    (row.mime_type || '').toLowerCase().includes('pdf');
  const contentType = isPdf ? 'application/pdf' : row.mime_type || 'application/octet-stream';

  const buf = Buffer.from(row.file_data, 'base64');
  return new NextResponse(buf, {
    status: 200,
    headers: {
      'Content-Type': contentType,
      'Content-Disposition': `inline; filename="${row.original_name.replace(/"/g, '')}"`,
      'Content-Length': String(buf.length),
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'public, max-age=86400',
    },
  });
}
