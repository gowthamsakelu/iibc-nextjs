import { query } from '@/lib/db';

export interface MentorOption {
  name: string;
  designation: string;
  department: string;
  specialization: string;
  photo_data?: string | null;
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
  const facultyRows = await query<{
    full_name: string;
    designation: string | null;
    department: string | null;
    specialization: string | null;
    photo_data: string | null;
  }>(
    `SELECT f.full_name, f.designation, f.department, f.specialization, f.photo_data
     FROM faculty_registrations f
     WHERE COALESCE(f.status, 'Active') = 'Active'
       AND NOT EXISTS (
         SELECT 1
         FROM users u
         WHERE LOWER(TRIM(COALESCE(u.role, ''))) IN ('admin', 'super admin', 'superadmin', 'staff')
           AND (
             (COALESCE(f.email, '') <> '' AND LOWER(TRIM(u.email)) = LOWER(TRIM(f.email)))
             OR LOWER(TRIM(u.name)) = LOWER(TRIM(f.full_name))
           )
       )
     ORDER BY f.id DESC`
  ).catch(() => []);

  const seen = new Map<string, MentorOption>();

  for (const row of facultyRows) {
    const name = String(row.full_name || '').trim();
    if (!name || /super\s*admin/i.test(name)) continue;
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
      photo_data: row.photo_data || null,
      label: buildMentorLabel(name, designation, department, specialization),
    });
  }

  // Fallback to users with strict Faculty role only when faculty_registrations is empty
  if (seen.size === 0) {
    const userRows = await query<{
      name: string;
      designation: string | null;
      department: string | null;
      role: string;
    }>(
      `SELECT name, designation, department, role
       FROM users
       WHERE LOWER(TRIM(COALESCE(role, ''))) = 'faculty'
         AND COALESCE(status, 'Active') = 'Active'
       ORDER BY id DESC`
    ).catch(() => []);

    for (const row of userRows) {
      const name = String(row.name || '').trim();
      if (!name || /super\s*admin/i.test(name)) continue;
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
  }

  return Array.from(seen.values()).sort((a, b) => a.name.localeCompare(b.name));
}
