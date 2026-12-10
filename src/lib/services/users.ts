import bcrypt from 'bcryptjs';
import { query, queryOne, execute } from '@/lib/db';
import { computeInitials, parsePermissions } from '@/lib/auth';
import { getDefaultPermissions } from '@/lib/config';

export interface UserRecord {
  id: number;
  user_id: string | null;
  emp_id: string;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  gender: string;
  designation: string | null;
  department: string | null;
  reporting_manager: string | null;
  location: string | null;
  experience: string | null;
  status: string;
  avatar_img: string | null;
  avatar_color: string;
  initials: string;
  linkedin: string | null;
  short_details: string | null;
  joined_date: string | null;
  permissions: Record<string, unknown>;
  created_at: string;
}

function formatUserRow(row: Record<string, unknown>): UserRecord {
  const role = String(row.role || 'Student');
  return {
    id: Number(row.id),
    user_id: row.user_id ? String(row.user_id) : null,
    emp_id: String(row.emp_id || ''),
    name: String(row.name || ''),
    email: String(row.email || ''),
    phone: row.phone ? String(row.phone) : null,
    role,
    gender: String(row.gender || 'Male'),
    designation: row.designation ? String(row.designation) : null,
    department: row.department ? String(row.department) : null,
    reporting_manager: row.reporting_manager ? String(row.reporting_manager) : null,
    location: row.location ? String(row.location) : null,
    experience: row.experience ? String(row.experience) : null,
    status: String(row.status || 'Active'),
    avatar_img: row.avatar_img ? String(row.avatar_img) : null,
    avatar_color: String(row.avatar_color || 'blue'),
    initials: String(row.initials || computeInitials(String(row.name || 'U'))),
    linkedin: row.linkedin ? String(row.linkedin) : null,
    short_details: row.short_details ? String(row.short_details) : null,
    joined_date: row.joined_date ? String(row.joined_date) : null,
    permissions: parsePermissions(row.permissions ? String(row.permissions) : null, role),
    created_at: String(row.created_at || ''),
  };
}

export async function getUserCounts() {
  const rows = await query<{ role: string; cnt: string }>(
    `SELECT role, COUNT(*)::text AS cnt FROM users GROUP BY role`
  );
  const counts: Record<string, number> = {
    All: 0,
    Admin: 0,
    Admins: 0,
    Faculty: 0,
    Student: 0,
    Students: 0,
    Staff: 0,
    Mentor: 0,
    Manager: 0,
  };
  for (const r of rows) {
    const c = Number(r.cnt || 0);
    counts.All += c;
    const roleLower = (r.role || '').toLowerCase();
    if (roleLower === 'super admin' || roleLower === 'super administrator' || roleLower === 'admin') {
      counts.Admin += c;
      counts.Admins += c;
    } else if (roleLower === 'faculty' || roleLower === 'mentor') {
      counts.Faculty += c;
      counts.Mentor += c;
    } else if (roleLower === 'student') {
      counts.Student += c;
      counts.Students += c;
    } else if (roleLower === 'staff') {
      counts.Staff += c;
    } else if (roleLower === 'manager') {
      counts.Manager += c;
    }
  }
  return counts;
}

export async function listUsers(role = 'All', search = ''): Promise<UserRecord[]> {
  const rows = await query(
    `SELECT id, user_id, emp_id, name, email, phone, role, gender, designation, department,
            reporting_manager, location, experience, status, avatar_img, avatar_color, initials,
            linkedin, short_details, joined_date, permissions, created_at
     FROM users
     ORDER BY
       CASE WHEN LOWER(role) IN ('super admin', 'super administrator') OR emp_id = 'IIBC_SUPERADMIN' THEN 0 ELSE 1 END,
       id ASC`
  );
  let users = rows.map(formatUserRow);

  if (role && role !== 'All') {
    const rl = role.toLowerCase();
    users = users.filter((u) => {
      const ur = u.role.toLowerCase();
      if (rl === 'admins' || rl === 'admin') {
        return ur === 'admin' || ur === 'super admin' || ur === 'super administrator';
      }
      if (rl === 'students' || rl === 'student') {
        return ur === 'student';
      }
      return ur === rl;
    });
  }

  if (search.trim()) {
    const q = search.trim().toLowerCase();
    users = users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.emp_id.toLowerCase().includes(q) ||
        (u.designation || '').toLowerCase().includes(q) ||
        (u.department || '').toLowerCase().includes(q)
    );
  }

  return users;
}

export async function getUserById(id: number): Promise<UserRecord | null> {
  const row = await queryOne(`SELECT * FROM users WHERE id = $1 LIMIT 1`, [id]);
  return row ? formatUserRow(row) : null;
}

export async function createUser(data: Record<string, unknown>) {
  const name = String(data.name || '').trim();
  const email = String(data.email || '').trim().toLowerCase();
  const role = String(data.role || 'Student').trim();
  const status = String(data.status || 'Active').trim();
  const password = String(data.password || '').trim();

  const errors: Record<string, string> = {};
  if (name.length < 2) errors.name = 'Name must be at least 2 characters.';
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Valid email is required.';
  if (email && !/\.(org|edu\.in|in)$/i.test(email)) errors.email = 'Only official emails are allowed (.org, .edu.in, .in). Personal emails are not accepted.';
  if (password && password.length < 6) errors.password = 'Password must be at least 6 characters.';

  if (Object.keys(errors).length > 0) {
    return { ok: false as const, errors };
  }

  const existing = await queryOne(`SELECT id FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1`, [email]);
  if (existing) {
    return { ok: false as const, errors: { email: 'A user with this email already exists.' } };
  }

  const empId =
    String(data.emp_id || '').trim() ||
    `${role.slice(0, 3).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;
  const hashedPassword = await bcrypt.hash(password || 'IIBC@123', 10);
  const perms = data.permissions
    ? typeof data.permissions === 'string'
      ? data.permissions
      : JSON.stringify(data.permissions)
    : JSON.stringify(getDefaultPermissions(role));

  const colors = ['blue', 'purple', 'green', 'amber', 'maroon', 'sky'];
  const avatarColor = String(data.avatar_color || colors[Math.floor(Math.random() * colors.length)]);
  const initials = computeInitials(name);

  const row = await queryOne(
    `INSERT INTO users (
      user_id, emp_id, name, email, phone, role, gender, designation, department,
      reporting_manager, location, experience, status, avatar_img, avatar_color,
      initials, password, linkedin, short_details, joined_date, permissions
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21)
    RETURNING *`,
    [
      String(data.user_id || empId),
      empId,
      name,
      email,
      data.phone ? String(data.phone) : null,
      role,
      String(data.gender || 'Male'),
      data.designation ? String(data.designation) : (String(data.job_title || role)),
      data.department ? String(data.department) : 'IIBC Center',
      data.reporting_manager ? String(data.reporting_manager) : 'Dr. Anand Barai',
      data.location ? String(data.location) : 'Mumbai Campus',
      data.experience ? String(data.experience) : '1 Year',
      status,
      data.avatar_img ? String(data.avatar_img) : null,
      avatarColor,
      initials,
      hashedPassword,
      data.linkedin ? String(data.linkedin) : null,
      data.short_details ? String(data.short_details) : null,
      data.joined_date ? String(data.joined_date) : new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      perms,
    ]
  );

  return { ok: true as const, user: formatUserRow(row!) };
}

export async function updateUser(id: number, data: Record<string, unknown>) {
  const current = await queryOne(`SELECT * FROM users WHERE id = $1 LIMIT 1`, [id]);
  if (!current) {
    return { ok: false as const, error: 'User not found' };
  }

  const name = data.name !== undefined ? String(data.name).trim() : String(current.name);
  const email = data.email !== undefined ? String(data.email).trim().toLowerCase() : String(current.email);
  const userId =
    data.user_id !== undefined
      ? String(data.user_id).trim() || null
      : (current.user_id ? String(current.user_id) : null);
  const role = data.role !== undefined ? String(data.role).trim() : String(current.role);
  const status = data.status !== undefined ? String(data.status).trim() : String(current.status);
  const phone = data.phone !== undefined ? String(data.phone) : current.phone;
  const gender = data.gender !== undefined ? String(data.gender) : current.gender;
  const designation = data.designation !== undefined ? String(data.designation) : current.designation;
  const department = data.department !== undefined ? String(data.department) : current.department;
  const reportingManager = data.reporting_manager !== undefined ? String(data.reporting_manager) : current.reporting_manager;
  const location = data.location !== undefined ? String(data.location) : current.location;
  const experience = data.experience !== undefined ? String(data.experience) : current.experience;
  const avatarImg = data.avatar_img !== undefined ? (data.avatar_img ? String(data.avatar_img) : null) : current.avatar_img;
  const linkedin = data.linkedin !== undefined ? String(data.linkedin) : current.linkedin;
  const shortDetails = data.short_details !== undefined ? String(data.short_details) : current.short_details;
  const initials = computeInitials(name);

  if (userId) {
    const dupUser = await queryOne(
      `SELECT id FROM users WHERE LOWER(COALESCE(user_id, '')) = LOWER($1) AND id <> $2 LIMIT 1`,
      [userId, id]
    );
    if (dupUser) {
      return { ok: false as const, error: 'Username / User ID is already taken by another user.' };
    }
  }

  let passwordSql = '';
  const params: unknown[] = [
    name, email, phone, role, gender, designation, department, reportingManager,
    location, experience, status, avatarImg, linkedin, shortDetails, initials, userId, id,
  ];

  const rawPassword = data.password !== undefined ? String(data.password).trim() : '';
  if (rawPassword.length > 0) {
    if (rawPassword.length < 6) {
      return { ok: false as const, error: 'Password must be at least 6 characters long.' };
    }
    const hashed = await bcrypt.hash(rawPassword, 10);
    params.push(hashed);
    passwordSql = `, password = $${params.length}, failed_login_attempts = 0, locked_until = NULL`;
  }

  const row = await queryOne(
    `UPDATE users SET
      name = $1, email = $2, phone = $3, role = $4, gender = $5,
      designation = $6, department = $7, reporting_manager = $8,
      location = $9, experience = $10, status = $11, avatar_img = $12,
      linkedin = $13, short_details = $14, initials = $15, user_id = $16, updated_at = CURRENT_TIMESTAMP
      ${passwordSql}
     WHERE id = $17 RETURNING *`,
    params
  );

  return { ok: true as const, user: formatUserRow(row!) };
}

export async function updateUserPermissions(id: number, permissions: unknown, role?: string) {
  const current = await queryOne(`SELECT * FROM users WHERE id = $1 LIMIT 1`, [id]);
  if (!current) return null;

  const permsStr = typeof permissions === 'string' ? permissions : JSON.stringify(permissions);
  const newRole = role ? role.trim() : String(current.role);

  const row = await queryOne(
    `UPDATE users SET permissions = $1, role = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3 RETURNING *`,
    [permsStr, newRole, id]
  );
  return row ? formatUserRow(row) : null;
}

export async function deleteUserById(id: number, currentUserId: number) {
  if (id === currentUserId) {
    return { ok: false as const, status: 403, error: 'You cannot delete your own account while logged in.' };
  }
  const target = await queryOne<{ role: string; emp_id: string }>(
    `SELECT role, emp_id FROM users WHERE id = $1 LIMIT 1`,
    [id]
  );
  if (!target) {
    return { ok: false as const, status: 400, error: 'User not found, protected (Super Admin cannot be deleted), or could not be deleted' };
  }
  const r = (target.role || '').toLowerCase();
  if (r === 'super admin' || r === 'super administrator' || target.emp_id === 'IIBC_SUPERADMIN') {
    return { ok: false as const, status: 400, error: 'User not found, protected (Super Admin cannot be deleted), or could not be deleted' };
  }
  await execute(`DELETE FROM users WHERE id = $1`, [id]);
  return { ok: true as const };
}
