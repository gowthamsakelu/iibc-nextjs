import { SignJWT, jwtVerify } from 'jose';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { queryOne, execute } from '@/lib/db';
import { APP_CONFIG, getDefaultPermissions, PermissionsMatrix } from '@/lib/config';

export const SESSION_COOKIE_NAME = 'iibc_session';

export interface AuthUser {
  id: number;
  user_id: string;
  emp_id: string;
  name: string;
  email: string;
  role: string;
  designation: string;
  department: string;
  avatar_img: string | null;
  avatar_color: string;
  avatar_initials: string;
  permissions: PermissionsMatrix;
  logged_in_at: string;
}

interface DbUserRow {
  id: number;
  user_id: string | null;
  emp_id: string;
  name: string;
  email: string;
  role: string;
  designation: string | null;
  department: string | null;
  status: string;
  avatar_img: string | null;
  avatar_color: string | null;
  initials: string | null;
  password: string | null;
  permissions: string | null;
  failed_login_attempts: number | null;
  locked_until: string | null;
}

function getSecretKey(): Uint8Array {
  const secret =
    process.env.SESSION_SECRET ||
    process.env.AUTH_SECRET ||
    'iibc-incubation-crm-default-dev-secret-change-in-vercel';
  return new TextEncoder().encode(secret);
}

export function normalizeBcryptHash(hash: string): string {
  // PHP password_hash() produces $2y$, while bcryptjs expects $2a$ or $2b$
  if (hash.startsWith('$2y$')) {
    return '$2b$' + hash.slice(4);
  }
  return hash;
}

export function parsePermissions(raw: string | null, role: string): PermissionsMatrix {
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return parsed as PermissionsMatrix;
      }
    } catch {
      // fall back to default
    }
  }
  return getDefaultPermissions(role);
}

export function computeInitials(name: string): string {
  const parts = (name || 'U').trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return (name || 'U').slice(0, 2).toUpperCase();
}

export function isSuperAdmin(user: Pick<AuthUser, 'role' | 'emp_id'> | null | undefined): boolean {
  if (!user) return false;
  const r = (user.role || '').toLowerCase().trim();
  return r === 'super admin' || r === 'super administrator' || user.emp_id === 'IIBC_SUPERADMIN';
}

export function isAdminOrSuperAdmin(user: Pick<AuthUser, 'role' | 'emp_id'> | null | undefined): boolean {
  if (!user) return false;
  if (isSuperAdmin(user)) return true;
  const r = (user.role || '').toLowerCase().trim();
  return r === 'admin' || r === 'manager';
}

export function isPfCommittee(user: Pick<AuthUser, 'role'> | null | undefined): boolean {
  if (!user) return false;
  const r = (user.role || '').toLowerCase().trim();
  return r === 'pf committee';
}

export function isFaculty(user: Pick<AuthUser, 'role'> | null | undefined): boolean {
  if (!user) return false;
  const r = (user.role || '').toLowerCase().trim();
  return r === 'faculty' || r === 'mentor' || r === 'pf committee';
}

export function isStudent(user: Pick<AuthUser, 'role'> | null | undefined): boolean {
  if (!user) return false;
  const r = (user.role || '').toLowerCase().trim();
  return r === 'student' || r === 'member' || r === 'team member';
}

export function hasPermission(
  user: AuthUser | null | undefined,
  module: string,
  feature: string,
  action: 'view' | 'add' | 'edit' | 'delete' | 'download' = 'view'
): boolean {
  if (!user) return false;
  if (isSuperAdmin(user)) return true;
  return Boolean(user.permissions?.[module]?.[feature]?.[action]);
}

export async function createSessionToken(userId: number, sessionId: string): Promise<string> {
  const expiresMinutes = APP_CONFIG.sessionLifetimeMinutes;
  return new SignJWT({ uid: userId, sid: sessionId })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${expiresMinutes}m`)
    .sign(getSecretKey());
}

export async function verifySessionToken(token: string): Promise<{ uid: number; sid: string } | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (typeof payload.uid === 'number' && typeof payload.sid === 'string') {
      return { uid: payload.uid, sid: payload.sid };
    }
    return null;
  } catch {
    return null;
  }
}

declare global {
  var __sessionUserCache: Map<number, { user: AuthUser; expiresAt: number }> | undefined;
}

const SESSION_CACHE_TTL_MS = 15000;

export function invalidateSessionUserCache(userId?: number): void {
  const cache = globalThis.__sessionUserCache;
  if (!cache) return;
  if (typeof userId === 'number') {
    cache.delete(userId);
  } else {
    cache.clear();
  }
}

export async function getSessionUser(): Promise<AuthUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const decoded = await verifySessionToken(token);
  if (!decoded) return null;

  if (!globalThis.__sessionUserCache) {
    globalThis.__sessionUserCache = new Map();
  }
  const cached = globalThis.__sessionUserCache.get(decoded.uid);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.user;
  }

  const row = await queryOne<DbUserRow>(
    `SELECT id, user_id, emp_id, name, email, role, designation, department, status,
            avatar_img, avatar_color, initials, permissions
     FROM users WHERE id = $1 LIMIT 1`,
    [decoded.uid]
  );

  if (!row || (row.status || '').toLowerCase() !== 'active') {
    globalThis.__sessionUserCache.delete(decoded.uid);
    return null;
  }

  const authUser: AuthUser = {
    id: row.id,
    user_id: row.user_id || row.emp_id,
    emp_id: row.emp_id,
    name: row.name,
    email: row.email,
    role: row.role,
    designation: row.designation || row.role,
    department: row.department || 'IIBC Center',
    avatar_img: row.avatar_img,
    avatar_color: row.avatar_color || 'blue',
    avatar_initials: row.initials || computeInitials(row.name),
    permissions: parsePermissions(row.permissions, row.role),
    logged_in_at: new Date().toISOString(),
  };

  globalThis.__sessionUserCache.set(decoded.uid, {
    user: authUser,
    expiresAt: Date.now() + SESSION_CACHE_TTL_MS,
  });

  return authUser;
}

export async function requireAuth(): Promise<{ user: AuthUser } | { response: NextResponse }> {
  const user = await getSessionUser();
  if (!user) {
    return {
      response: NextResponse.json(
        { success: false, message: 'Unauthorized. Please login.', login_required: true },
        { status: 401 }
      ),
    };
  }
  return { user };
}

export async function requirePermission(
  module: string,
  feature: string,
  action: 'view' | 'add' | 'edit' | 'delete' | 'download' = 'view'
): Promise<{ user: AuthUser } | { response: NextResponse }> {
  const auth = await requireAuth();
  if ('response' in auth) return auth;

  if (!hasPermission(auth.user, module, feature, action)) {
    return {
      response: NextResponse.json(
        { success: false, error: 'Forbidden: You do not have permission to perform this action.' },
        { status: 403 }
      ),
    };
  }
  return auth;
}

export async function attemptLogin(
  identifier: string,
  password: string,
  ipAddress = '',
  userAgent = ''
): Promise<{ success: true; user: AuthUser; token: string } | { success: false; message: string }> {
  const cleanId = identifier.trim();
  if (!cleanId || !password) {
    return { success: false, message: 'Please enter both User ID / Email and Password.' };
  }

  const row = await queryOne<DbUserRow>(
    `SELECT * FROM users
     WHERE LOWER(email) = LOWER($1)
        OR LOWER(emp_id) = LOWER($1)
        OR LOWER(COALESCE(user_id, '')) = LOWER($1)
     LIMIT 1`,
    [cleanId]
  );

  if (!row) {
    return { success: false, message: 'Invalid User ID / Email or Password.' };
  }

  if (row.locked_until) {
    const lockedUntil = new Date(row.locked_until).getTime();
    if (lockedUntil > Date.now()) {
      const minsLeft = Math.max(1, Math.ceil((lockedUntil - Date.now()) / 60000));
      return {
        success: false,
        message: `Account temporarily locked due to multiple failed attempts. Try again in ${minsLeft} minute(s).`,
      };
    }
  }

  const storedHash = row.password ? normalizeBcryptHash(row.password) : '';
  const passwordValid = storedHash ? await bcrypt.compare(password, storedHash) : false;

  if (!passwordValid) {
    const attempts = (row.failed_login_attempts || 0) + 1;
    if (attempts >= 5) {
      await execute(
        `UPDATE users SET failed_login_attempts = $1, locked_until = CURRENT_TIMESTAMP + INTERVAL '15 minutes' WHERE id = $2`,
        [attempts, row.id]
      );
      return {
        success: false,
        message: 'Too many failed login attempts. Account locked for 15 minutes.',
      };
    } else {
      await execute(`UPDATE users SET failed_login_attempts = $1 WHERE id = $2`, [attempts, row.id]);
    }
    return { success: false, message: 'Invalid User ID / Email or Password.' };
  }

  if ((row.status || '').toLowerCase() !== 'active') {
    return {
      success: false,
      message: `Your account is currently ${row.status}. Please contact the Administrator.`,
    };
  }

  await execute(
    `UPDATE users SET failed_login_attempts = 0, locked_until = NULL, last_login_at = CURRENT_TIMESTAMP WHERE id = $1`,
    [row.id]
  );

  const sessionId = crypto.randomUUID();
  await execute(
    `INSERT INTO user_sessions (session_id, user_id, ip_address, user_agent, last_activity)
     VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP)
     ON CONFLICT (session_id) DO UPDATE SET last_activity = CURRENT_TIMESTAMP`,
    [sessionId, row.id, ipAddress.slice(0, 64), userAgent.slice(0, 500)]
  );

  const token = await createSessionToken(row.id, sessionId);
  const authUser: AuthUser = {
    id: row.id,
    user_id: row.user_id || row.emp_id,
    emp_id: row.emp_id,
    name: row.name,
    email: row.email,
    role: row.role,
    designation: row.designation || row.role,
    department: row.department || 'IIBC Center',
    avatar_img: row.avatar_img,
    avatar_color: row.avatar_color || 'blue',
    avatar_initials: row.initials || computeInitials(row.name),
    permissions: parsePermissions(row.permissions, row.role),
    logged_in_at: new Date().toISOString(),
  };

  return { success: true, user: authUser, token };
}
