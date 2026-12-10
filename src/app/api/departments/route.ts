import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export const dynamic = 'force-dynamic';

const FALLBACK_DEPARTMENTS = [
  'Bachelor of Computer Applications (BCA)',
  'B.Sc. Data Science',
  'Master of Computer Applications (MCA)',
  'M.Sc. Data Science',
  'B.Tech in CSE (Cyber Security)',
  'B.Tech in Artificial Intelligence & Machine Learning',
  'B.Tech in Robotics & Automation',
  'B.Tech in Information Technology',
  'B.Tech in Computer Engineering',
  'B.Tech in Artificial Intelligence and Data Science',
  'B.Tech in Electronics & Telecommunications (EXTC)',
  'B.Tech in Electronics & Computer Science (E-CS)',
  'B.Tech in Electrical Engineering',
  'M.Tech in Computer Engineering',
  'M.Tech in Micro Electronics & VLSI Design',
  'Ph.D Engineering & Technology',
  'B.E INFT',
  'B.E CMPN',
  'B.E EXTC',
  'B.E ECS',
  'B.E ELEC',
];

export async function GET() {
  try {
    const rows = await query<{ department: string }>(
      `SELECT DISTINCT TRIM(department) AS department FROM (
         SELECT department FROM faculty_registrations WHERE department IS NOT NULL AND TRIM(department) <> ''
         UNION
         SELECT department FROM users WHERE department IS NOT NULL AND TRIM(department) <> ''
         UNION
         SELECT department FROM projects WHERE department IS NOT NULL AND TRIM(department) <> ''
       ) t
       ORDER BY department ASC`
    );

    const dbDepts = rows
      .map((r) => String(r.department || '').trim())
      .filter((d) => d && d.toLowerCase() !== 'other' && d.toLowerCase() !== 'other option');

    const seen = new Set<string>(dbDepts.map((d) => d.toLowerCase()));
    const combined = [...dbDepts];
    for (const d of FALLBACK_DEPARTMENTS) {
      if (!seen.has(d.toLowerCase())) {
        combined.push(d);
        seen.add(d.toLowerCase());
      }
    }

    return NextResponse.json(
      { success: true, departments: combined },
      { headers: { 'Cache-Control': 'private, max-age=60, stale-while-revalidate=300' } }
    );
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to fetch departments';
    return NextResponse.json(
      { success: false, departments: FALLBACK_DEPARTMENTS, error: msg },
      { status: 200 }
    );
  }
}
