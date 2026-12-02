import { NextRequest, NextResponse } from 'next/server';
import { isSuperAdmin, requireAuth } from '@/lib/auth';
import { execute } from '@/lib/db';
import { parseRequestBody } from '@/lib/request';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;
  if (!isSuperAdmin(auth.user)) {
    return NextResponse.json({ success: false, error: 'Funding & Grants are restricted to Super Admin.' }, { status: 403 });
  }

  const { id } = await context.params;
  const body = await parseRequestBody(req);
  const amount = String(body.amount || '');
  const count = await execute(
    `UPDATE projects SET funding_amount = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2`,
    [amount, Number(id)]
  );
  return NextResponse.json({ success: count > 0, funding_amount: amount });
}
