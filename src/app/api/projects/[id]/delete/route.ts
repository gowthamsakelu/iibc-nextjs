import { NextRequest, NextResponse } from 'next/server';
import { requirePermission } from '@/lib/auth';
import { execute } from '@/lib/db';

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requirePermission('projects', 'project_applications', 'delete');
  if ('response' in auth) return auth.response;

  const { id } = await context.params;
  const count = await execute(`DELETE FROM projects WHERE id = $1`, [Number(id)]);
  return NextResponse.json({ success: count > 0 });
}
