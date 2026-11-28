import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { parseRequestBody } from '@/lib/request';
import { updateSubmissionStatus } from '@/lib/services/registration';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;

  const { id } = await context.params;
  const body = await parseRequestBody(req);
  const status = String(body.status || '').trim();
  if (!['Pending Review', 'Approved', 'Rejected'].includes(status)) {
    return NextResponse.json({ success: false, error: 'Invalid status' }, { status: 422 });
  }

  const res = await updateSubmissionStatus(
    Number(id),
    status,
    body.remarks ? String(body.remarks) : undefined,
    auth.user.name
  );
  if (!res) {
    return NextResponse.json({ success: false, error: 'Submission not found' }, { status: 404 });
  }
  return NextResponse.json({
    success: true,
    message: `Submission ${status}`,
    ...res,
  });
}
