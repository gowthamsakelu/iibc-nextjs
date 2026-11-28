import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { query } from '@/lib/db';

export async function GET() {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;

  const admins = await query(
    `SELECT id, emp_id, name, email, role, designation, avatar_img, avatar_color, initials
     FROM users
     WHERE LOWER(role) IN ('admin', 'super admin', 'super administrator', 'superadmin')
     ORDER BY id ASC`
  );

  const projects = await query(
    `SELECT id, code, title, stage, stage_badge_color, lead_name
     FROM projects
     WHERE is_archived = FALSE
     ORDER BY id DESC`
  );

  return NextResponse.json({
    success: true,
    current_user: auth.user,
    admins,
    projects,
  });
}
