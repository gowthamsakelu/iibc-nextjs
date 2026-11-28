import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { query, queryOne } from '@/lib/db';
import { parseRequestBody } from '@/lib/request';

export async function GET() {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;

  const events = await query(
    `SELECT e.*, p.title AS project_title, p.code AS project_code, p.stage AS project_stage
     FROM calendar_events e
     LEFT JOIN projects p ON p.id = e.project_id
     ORDER BY e.event_date ASC, e.start_time ASC`
  );
  return NextResponse.json({ success: true, events });
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;

  const body = await parseRequestBody(req);
  const title = String(body.title || '').trim();
  const eventDate = String(body.event_date || '').trim();
  const startTime = String(body.start_time || '10:30').trim();
  if (!title || !eventDate) {
    return NextResponse.json({ success: false, error: 'Title and event date are required' }, { status: 422 });
  }

  const row = await queryOne(
    `INSERT INTO calendar_events (project_id, created_by, title, event_type, description, event_date, start_time, location, status)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'Scheduled')
     RETURNING *`,
    [
      body.project_id ? Number(body.project_id) : null,
      auth.user.id,
      title,
      String(body.event_type || 'Presentation'),
      body.description ? String(body.description) : null,
      eventDate,
      startTime,
      String(body.location || 'Innovation Hub • Room 402'),
    ]
  );

  return NextResponse.json({ success: true, event: row }, { status: 201 });
}
