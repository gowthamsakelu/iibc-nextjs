import { query } from '@/lib/db';

export interface MentorOption {
  name: string;
  designation: string;
  department: string;
  specialization: string;
  label: string;
}

function buildMentorLabel(
  name: string,
  designation: string,
  department: string,
  specialization: string
): string {
  const details = [designation, department || specialization].filter(Boolean).join(' • ');
  return details ? `${name} • ${details}` : name;
}

export async function getActiveMentors(): Promise<MentorOption[]> {
  const [facultyRows, userRows] = await Promise.all([
    query<{
      full_name: string;
      designation: string | null;
      department: string | null;
      specialization: string | null;
    }>(
      `SELECT full_name, designation, department, specialization
       FROM faculty_registrations
       WHERE COALESCE(status, 'Active') = 'Active'
       ORDER BY id DESC`
    ).catch(() => []),
    query<{
      name: string;
      designation: string | null;
      department: string | null;
      role: string;
    }>(
      `SELECT name, designation, department, role
       FROM users
       WHERE LOWER(role) IN ('faculty', 'mentor')
         AND COALESCE(status, 'Active') = 'Active'
       ORDER BY id DESC`
    ).catch(() => []),
  ]);

  const seen = new Map<string, MentorOption>();

  for (const row of facultyRows) {
    const name = String(row.full_name || '').trim();
    if (!name) continue;
    const key = name.toLowerCase();
    if (seen.has(key)) continue;
    const designation = String(row.designation || '').trim();
    const department = String(row.department || '').trim();
    const specialization = String(row.specialization || '').trim();
    seen.set(key, {
      name,
      designation,
      department,
      specialization,
      label: buildMentorLabel(name, designation, department, specialization),
    });
  }

  for (const row of userRows) {
    const name = String(row.name || '').trim();
    if (!name) continue;
    const key = name.toLowerCase();
    if (seen.has(key)) continue;
    const designation = String(row.designation || row.role || '').trim();
    const department = String(row.department || '').trim();
    seen.set(key, {
      name,
      designation,
      department,
      specialization: '',
      label: buildMentorLabel(name, designation, department, ''),
    });
  }

  return Array.from(seen.values()).sort((a, b) => a.name.localeCompare(b.name));
}
