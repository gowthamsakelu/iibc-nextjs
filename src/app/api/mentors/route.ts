import { NextResponse } from 'next/server';
import { getActiveMentors } from '@/lib/services/mentors';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const mentors = await getActiveMentors();
    return NextResponse.json(
      { success: true, mentors },
      { headers: { 'Cache-Control': 'private, max-age=60, stale-while-revalidate=300' } }
    );
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to fetch mentors';
    return NextResponse.json({ success: false, mentors: [], error: msg }, { status: 500 });
  }
}
