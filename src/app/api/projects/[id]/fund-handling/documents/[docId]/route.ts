import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { queryOne } from '@/lib/db';
import { userCanAccessProject } from '@/lib/services/projects';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string; docId: string }> }
) {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;

  const { id, docId } = await context.params;
  const projectId = Number(id);
  const documentId = Number(docId);
  const source = req.nextUrl.searchParams.get('source') || 'request';

  if (!projectId || !documentId) {
    return NextResponse.json({ error: 'Invalid parameters' }, { status: 400 });
  }

  const canAccess = await userCanAccessProject(auth.user, projectId);
  if (!canAccess) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  let row: { original_name: string; mime_type: string; file_data: string } | null = null;
  if (source === 'expense') {
    row = await queryOne(
      `SELECT original_name, mime_type, file_data FROM fund_expense_documents WHERE id = $1 AND project_id = $2 LIMIT 1`,
      [documentId, projectId]
    );
  } else if (source === 'disbursement') {
    row = await queryOne(
      `SELECT proof_name AS original_name, proof_mime AS mime_type, proof_data AS file_data
       FROM fund_disbursements WHERE id = $1 AND project_id = $2 LIMIT 1`,
      [documentId, projectId]
    );
  } else {
    row = await queryOne(
      `SELECT original_name, mime_type, file_data FROM fund_request_documents WHERE id = $1 AND project_id = $2 LIMIT 1`,
      [documentId, projectId]
    );
  }

  if (!row || !row.file_data) {
    return NextResponse.json({ error: 'Document not found' }, { status: 404 });
  }

  const buf = Buffer.from(row.file_data, 'base64');
  return new NextResponse(buf, {
    headers: {
      'Content-Type': row.mime_type || 'application/octet-stream',
      'Content-Disposition': `inline; filename="${encodeURIComponent(row.original_name || 'document')}"`,
      'Cache-Control': 'private, no-store',
    },
  });
}
