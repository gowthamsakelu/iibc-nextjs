import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { updateSubmissionStatus } from '@/lib/services/registration';

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;
  const { id } = await context.params;
  const res = await updateSubmissionStatus(Number(id), 'Rejected', undefined, auth.user.name);
  if (!res) {
    return NextResponse.json({ success: false, error: 'Submission not found' }, { status: 404 });
  }
  return NextResponse.json({ success: true, message: 'Submission Rejected', ...res });
}
