import { NextResponse } from 'next/server';
import { isAdminOrSuperAdmin, requireAuth } from '@/lib/auth';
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

export async function GET() {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;
  if (!isAdminOrSuperAdmin(auth.user)) {
    return NextResponse.json(
      { success: false, error: 'Chat is restricted to Admin and Super Admin.' },
      { status: 403 }
    );
  }

  const users = await query<{
    id: number;
    name: string;
    role: string;
    designation: string | null;
    avatar_img: string | null;
  }>(
    `SELECT id, name, role, designation, avatar_img
     FROM users
     WHERE LOWER(role) IN ('admin', 'super admin', 'super administrator', 'manager', 'staff')
        OR LOWER(name) LIKE '%rane%'
        OR LOWER(name) LIKE '%finance%'
        OR LOWER(name) LIKE '%operations%'
        OR LOWER(name) LIKE '%iibc%'
     ORDER BY id ASC`
  );

  const findUser = (matcher: (u: (typeof users)[number]) => boolean) => users.find(matcher);

  const superAdminUser = findUser(
    (u) =>
      u.role.toLowerCase().includes('super admin') ||
      u.name.toLowerCase().includes('super admin') ||
      u.name.toLowerCase().includes('sudhakar')
  );
  const raneUser = findUser((u) => u.name.toLowerCase().includes('rane'));
  const financeUser = findUser((u) => u.name.toLowerCase().includes('finance'));
  const operationsUser = findUser((u) => u.name.toLowerCase().includes('operations'));
  const iibcUser = findUser((u) => u.name.toLowerCase().includes('iibc'));

  const admins: DirectoryChannel[] = [
    {
      id: superAdminUser ? Number(superAdminUser.id) : -101,
      name: 'Super Admin',
      role: 'Super Admin',
      designation: 'Top-Level Authority',
      initials: 'SA',
      avatar_color: 'gold',
      avatar_img: superAdminUser?.avatar_img || '/assets/img/logo.png',
      is_super_admin: true,
      ring_color: 'gold',
    },
    {
      id: raneUser ? Number(raneUser.id) : -102,
      name: 'Rane Sir',
      role: 'Leadership',
      designation: 'Founder & Chancellor Office',
      initials: 'RS',
      avatar_color: 'maroon',
      avatar_img: raneUser?.avatar_img || null,
    },
    {
      id: financeUser ? Number(financeUser.id) : -103,
      name: 'Finance',
      role: 'Department',
      designation: 'Finance & Grants Desk',
      initials: 'FN',
      avatar_color: 'emerald',
      avatar_img: financeUser?.avatar_img || null,
    },
    {
      id: operationsUser ? Number(operationsUser.id) : -104,
      name: 'Operations',
      role: 'Department',
      designation: 'Incubation Operations',
      initials: 'OP',
      avatar_color: 'blue',
      avatar_img: operationsUser?.avatar_img || null,
    },
    {
      id: iibcUser ? Number(iibcUser.id) : -105,
      name: 'IIBC',
      role: 'Core Cell',
      designation: 'Innovation & Incubation Cell',
      initials: 'II',
      avatar_color: 'maroon',
      avatar_img: iibcUser?.avatar_img || '/assets/img/logo.png',
    },
  ];

  const projects = await query(
    `SELECT id, code, title, stage, department FROM projects ORDER BY id DESC`
  );

  return NextResponse.json({
    success: true,
    current_user: auth.user,
    admins,
    projects,
  });
}
