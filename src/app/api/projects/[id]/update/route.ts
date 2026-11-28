import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { parseRequestBody } from '@/lib/request';
import { updateProjectFields } from '@/lib/services/projects';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;

  const { id } = await context.params;
  const body = await parseRequestBody(req);
  const project = await updateProjectFields(Number(id), body);
  if (!project) {
    return NextResponse.json({ success: false, error: 'Project not found' }, { status: 400 });
  }
  return NextResponse.json({ success: true, project });
}
