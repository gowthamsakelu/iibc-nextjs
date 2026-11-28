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
    `UPDATE projects SET is_archived = TRUE, archived_at = CURRENT_TIMESTAMP, archived_by = $1 WHERE id = $2`,
    [auth.user.id, Number(id)]
  );
  return NextResponse.json({ success: count > 0 });
}
