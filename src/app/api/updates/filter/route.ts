import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { query } from '@/lib/db';

export async function GET(req: NextRequest) {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;

  const projectId = Number(req.nextUrl.searchParams.get('project_id') || 0);
  const type = req.nextUrl.searchParams.get('type') || 'All';
  if (!projectId) {
    return NextResponse.json({ success: false, error: 'Project ID required' }, { status: 422 });
  }

  const updates =
    type && type !== 'All'
      ? await query(`SELECT * FROM project_updates WHERE project_id = $1 AND type = $2 ORDER BY id DESC`, [
          projectId,
          type,
        ])
      : await query(`SELECT * FROM project_updates WHERE project_id = $1 ORDER BY id DESC`, [projectId]);

  return NextResponse.json({ success: true, updates });
}
