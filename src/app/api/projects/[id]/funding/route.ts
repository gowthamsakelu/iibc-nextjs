import { NextRequest, NextResponse } from 'next/server';
import { requirePermission } from '@/lib/auth';
import { execute } from '@/lib/db';
import { parseRequestBody } from '@/lib/request';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requirePermission('funding', 'grant_approvals', 'edit');
  if ('response' in auth) return auth.response;

  const { id } = await context.params;
  const body = await parseRequestBody(req);
  const amount = String(body.amount || '');
  const count = await execute(
    `UPDATE projects SET funding_amount = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2`,
    [amount, Number(id)]
  );
  return NextResponse.json({ success: count > 0, funding_amount: amount });
}
