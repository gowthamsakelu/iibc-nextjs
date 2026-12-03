import { NextResponse } from 'next/server';
import { isAdminOrSuperAdmin, isSuperAdmin, requireAuth } from '@/lib/auth';
import { query } from '@/lib/db';

interface DirectoryChannel {
  id: number;
  name: string;
  role: string;
  designation: string;
  initials: string;
  avatar_color: string;
  avatar_img: string | null;
  is_super_admin?: boolean;
  ring_color?: string;
}

function makeInitials(name: string, fallback = 'AD'): string {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return fallback;
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export async function GET() {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;
  if (!isAdminOrSuperAdmin(auth.user)) {
    return NextResponse.json(
      { success: false, error: 'Chat is restricted to Admin and Super Admin.' },
      { status: 403 }
    );
  }

  const superAdminViewer = isSuperAdmin(auth.user);

  const allUsers = await query<{
    id: number;
    name: string;
    email: string | null;
    emp_id: string | null;
    role: string;
    designation: string | null;
    department: string | null;
    avatar_img: string | null;
  }>(
    `SELECT id, name, email, emp_id, role, designation, department, avatar_img
     FROM users
     ORDER BY id ASC`
  );

  const facultyPhotos = await query<{
    email: string | null;
    full_name: string | null;
    photo_data: string | null;
  }>(
    `SELECT email, full_name, photo_data
     FROM faculty_registrations
     WHERE COALESCE(photo_data, '') <> ''`
  ).catch(() => []);

  const photoByEmail = new Map<string, string>();
  const photoByName = new Map<string, string>();
  for (const fp of facultyPhotos) {
    if (fp.email && fp.photo_data) photoByEmail.set(fp.email.toLowerCase().trim(), fp.photo_data);
    if (fp.full_name && fp.photo_data) photoByName.set(fp.full_name.toLowerCase().trim(), fp.photo_data);
  }

  const resolveAvatar = (u: (typeof allUsers)[number]): string | null => {
    if (u.avatar_img) return u.avatar_img;
    if (u.email && photoByEmail.has(u.email.toLowerCase().trim())) {
      return photoByEmail.get(u.email.toLowerCase().trim()) || null;
    }
    if (u.name && photoByName.has(u.name.toLowerCase().trim())) {
      return photoByName.get(u.name.toLowerCase().trim()) || null;
    }
    return null;
  };

  const findUser = (matcher: (u: (typeof allUsers)[number]) => boolean) => allUsers.find(matcher);

  const sunilRaneUser = findUser(
    (u) =>
      u.name.toLowerCase().includes('sunil rane') ||
      u.name.toLowerCase().includes('rane') ||
      u.role.toLowerCase().includes('super admin') ||
      u.emp_id === 'IIBC_SUPERADMIN'
  );
  const opsUser = findUser((u) => u.name.toLowerCase().includes('operations'));
  const iibcUser = findUser((u) => u.name.toLowerCase().includes('iibc'));
  const financeUser = findUser((u) => u.name.toLowerCase().includes('finance'));

  const coreAdminStaff: DirectoryChannel[] = [
    {
      id: sunilRaneUser ? Number(sunilRaneUser.id) : -101,
      name: 'Shree Sunil Rane',
      role: 'Super Admin',
      designation: 'Super Admin • Founder & Chancellor',
      initials: 'SR',
      avatar_color: 'gold',
      avatar_img: (sunilRaneUser && resolveAvatar(sunilRaneUser)) || '/assets/images/atharva_university_logo.jpg',
      is_super_admin: true,
      ring_color: 'gold',
    },
    {
      id: opsUser ? Number(opsUser.id) : -104,
      name: 'Operations',
      role: 'Staff & Operations',
      designation: 'Incubation Operations',
      initials: 'OP',
      avatar_color: 'blue',
      avatar_img: (opsUser && resolveAvatar(opsUser)) || null,
    },
    {
      id: iibcUser ? Number(iibcUser.id) : -105,
      name: 'IIBC',
      role: 'Core Cell',
      designation: 'Innovation & Incubation Cell',
      initials: 'II',
      avatar_color: 'maroon',
      avatar_img: (iibcUser && resolveAvatar(iibcUser)) || '/assets/images/iibc_logo.png',
    },
    {
      id: financeUser ? Number(financeUser.id) : -103,
      name: 'Finance',
      role: 'Finance Desk',
      designation: 'Finance & Grants',
      initials: 'FN',
      avatar_color: 'emerald',
      avatar_img: (financeUser && resolveAvatar(financeUser)) || null,
    },
  ];

  const coreIds = new Set(coreAdminStaff.map((c) => c.id).filter((id) => id > 0));

  const extraAdminStaff: DirectoryChannel[] = allUsers
    .filter((u) => {
      if (coreIds.has(Number(u.id))) return false;
      const r = String(u.role || '').toLowerCase().trim();
      return ['admin', 'staff', 'manager', 'super admin', 'super administrator'].includes(r);
    })
    .map((u) => ({
      id: Number(u.id),
      name: u.name,
      role: u.role,
      designation: u.designation || u.role,
      initials: makeInitials(u.name, 'ST'),
      avatar_color: 'maroon',
      avatar_img: resolveAvatar(u),
    }));

  const adminStaffGroup = [...coreAdminStaff, ...extraAdminStaff];

  const facultyGroup: DirectoryChannel[] = allUsers
    .filter((u) => ['faculty', 'mentor'].includes(String(u.role || '').toLowerCase().trim()))
    .map((u) => ({
      id: Number(u.id),
      name: u.name,
      role: u.role,
      designation: u.designation || u.department || 'Faculty',
      initials: makeInitials(u.name, 'FC'),
      avatar_color: 'blue',
      avatar_img: resolveAvatar(u),
    }));

  const councilGroup: DirectoryChannel[] = allUsers
    .filter((u) => {
      const combined = `${u.role || ''} ${u.designation || ''} ${u.emp_id || ''}`.toLowerCase();
      return (
        combined.includes('council') ||
        combined.includes('general secretary') ||
        combined.includes('head') ||
        combined.includes('hod') ||
        combined.includes('president') ||
        combined.includes('secretary') ||
        u.emp_id === 'ADM-001'
      );
    })
    .map((u) => ({
      id: Number(u.id),
      name: u.name,
      role: u.role,
      designation: u.designation || 'Council',
      initials: makeInitials(u.name, 'CN'),
      avatar_color: 'purple',
      avatar_img: resolveAvatar(u),
    }));

  const studentsGroup: DirectoryChannel[] = allUsers
    .filter((u) => String(u.role || '').toLowerCase().trim() === 'student')
    .slice(0, 60)
    .map((u) => ({
      id: Number(u.id),
      name: u.name,
      role: 'Student',
      designation: u.department || 'Student Innovator',
      initials: makeInitials(u.name, 'ST'),
      avatar_color: 'emerald',
      avatar_img: resolveAvatar(u),
    }));

  const projects = await query(
    `SELECT id, code, title, stage, department FROM projects ORDER BY id DESC`
  );

  return NextResponse.json({
    success: true,
    is_super_admin: superAdminViewer,
    current_user: auth.user,
    admins: adminStaffGroup,
    groups: {
      admin_staff: adminStaffGroup,
      faculty: facultyGroup,
      council: councilGroup,
      students: studentsGroup,
    },
    projects,
  });
}
