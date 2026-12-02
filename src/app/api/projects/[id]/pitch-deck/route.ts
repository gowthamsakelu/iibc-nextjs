import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { execute, queryOne } from '@/lib/db';
import { userCanAccessProject } from '@/lib/services/projects';

export const maxDuration = 60;

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;

  const { id } = await context.params;
  const projectId = Number(id);
  if (!projectId) {
    return NextResponse.json({ success: false, error: 'Invalid project ID' }, { status: 400 });
  }

  const canAccess = await userCanAccessProject(auth.user, projectId);
  if (!canAccess) {
    return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  }

  const form = await req.formData().catch(() => null);
  const file = form?.get('pitch_deck');
  if (!(file instanceof File) || file.size <= 0) {
    return NextResponse.json({ success: false, error: 'Please select a PDF or PPT/PPTX file.' }, { status: 422 });
  }

  if (file.size > 25 * 1024 * 1024) {
    return NextResponse.json({ success: false, error: 'File exceeds 25 MB limit.' }, { status: 422 });
  }

  const ext = (file.name.split('.').pop() || 'pdf').toLowerCase();
  const allowed = new Set(['pdf', 'ppt', 'pptx', 'doc', 'docx']);
  if (!allowed.has(ext)) {
    return NextResponse.json({ success: false, error: `Unsupported file type: .${ext}` }, { status: 422 });
  }

  const buf = Buffer.from(await file.arrayBuffer());
  const storedFilename = `reg_${Date.now()}_${crypto.randomBytes(6).toString('hex')}.${ext}`;
  const mimeType = (file.type || (ext === 'pdf' ? 'application/pdf' : 'application/octet-stream')).slice(0, 100);
  const originalName = file.name.slice(0, 255);

  const reg = await queryOne<{ id: number }>(
    `SELECT id FROM project_registrations WHERE project_id = $1 ORDER BY id DESC LIMIT 1`,
    [projectId]
  );

  let registrationId = reg?.id;
  if (!registrationId) {
    // Create a placeholder registration link/record if project was created manually
    let linkRow = await queryOne<{ id: number }>(
      `SELECT id FROM project_registration_links ORDER BY id ASC LIMIT 1`
    );
    if (!linkRow) {
      linkRow = await queryOne<{ id: number }>(
        `INSERT INTO project_registration_links (secure_token, title, is_active, created_by_name)
         VALUES ($1, 'Direct Portal Uploads', TRUE, 'System') RETURNING id`,
        [`iibc-direct-${crypto.randomBytes(4).toString('hex')}`]
      );
    }
    const proj = await queryOne<{ lead_name: string; department: string }>(
      `SELECT lead_name, department FROM projects WHERE id = $1 LIMIT 1`,
      [projectId]
    );
    const ref = `IIBC-UPD-${Date.now().toString(36).toUpperCase()}`;
    const regInserted = await queryOne<{ id: number }>(
      `INSERT INTO project_registrations (registration_link_id, project_id, registration_reference, leader_name, leader_email, leader_department)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
      [linkRow!.id, projectId, ref, proj?.lead_name || auth.user.name, auth.user.email, proj?.department || 'B.E. (IT)']
    );
    registrationId = regInserted!.id;
  }

  await execute(
    `INSERT INTO registration_documents (
      registration_id, project_id, original_name, stored_filename, file_path,
      file_size, mime_type, document_type, file_data
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, 'pitch_deck', $8)`,
    [
      registrationId,
      projectId,
      originalName,
      storedFilename,
      `/storage/uploads/registrations/${storedFilename}`,
      file.size,
      mimeType,
      buf.toString('base64'),
    ]
  );

  await execute(
    `UPDATE projects SET pitch_deck_file = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2`,
    [originalName, projectId]
  );

  await execute(
    `INSERT INTO project_updates (project_id, user_id, title, description, author, type, icon_type, color, created_at_formatted)
     VALUES ($1, $2, 'Pitch Deck Updated', $3, $4, 'Changes', 'document', 'blue', $5)`,
    [
      projectId,
      auth.user.id,
      `Uploaded updated presentation file: ${originalName}.`,
      auth.user.name,
      new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }),
    ]
  );

  return NextResponse.json({
    success: true,
    pitch_deck_file: originalName,
    pitch_deck_url: `/api/uploads/registrations/${storedFilename}`,
    pitch_deck_type: ext,
    pitch_deck_size: file.size,
  });
}
