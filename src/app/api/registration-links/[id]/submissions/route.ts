import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { getLinkSubmissions } from '@/lib/services/registration';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;

  const { id } = await context.params;
  const submissions = await getLinkSubmissions(Number(id));
  return NextResponse.json({ success: true, submissions });
}
