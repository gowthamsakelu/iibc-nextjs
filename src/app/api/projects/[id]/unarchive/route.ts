import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { execute } from '@/lib/db';

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;

  const { id } = await context.params;
  const count = await execute(
    `UPDATE projects SET is_archived = FALSE, archived_at = NULL, archived_by = NULL WHERE id = $1`,
    [Number(id)]
  );
  return NextResponse.json({ success: count > 0 });
}
