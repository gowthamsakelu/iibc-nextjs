import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { parseRequestBody } from '@/lib/request';
import { updateProjectStage } from '@/lib/services/projects';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;

  const { id } = await context.params;
  const body = await parseRequestBody(req);
  const stage = String(body.stage || '').trim();
  if (!stage) {
    return NextResponse.json({ success: false, error: 'Stage is required' }, { status: 422 });
  }
  const author = String(body.author || auth.user.name || 'Dr. Anand Barai (IIBC)');
  const res = await updateProjectStage(Number(id), stage, author);
  if (!res) {
    return NextResponse.json({ success: false, error: 'Project not found' }, { status: 404 });
  }
  return NextResponse.json({ success: true, ...res });
}
