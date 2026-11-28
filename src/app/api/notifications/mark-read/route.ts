import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { execute } from '@/lib/db';

export async function POST() {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;

  await execute(`UPDATE notifications SET is_read = TRUE WHERE is_read = FALSE`);
  return NextResponse.json({ success: true });
}
