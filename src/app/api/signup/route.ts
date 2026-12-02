import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { NextRequest, NextResponse } from 'next/server';
import {
  computeInitials,
  createSessionToken,
  parsePermissions,
  SESSION_COOKIE_NAME,
} from '@/lib/auth';
import { APP_CONFIG, getDefaultPermissions } from '@/lib/config';
import { execute, queryOne } from '@/lib/db';
import { parseRequestBody, getSafeRedirect } from '@/lib/request';

export async function POST(req: NextRequest) {
  try {
    const body = await parseRequestBody(req);
    const name = String(body.name || body.full_name || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    const confirmPassword = String(body.confirm_password || '');
    const phone = String(body.phone || '').trim();
    const department = String(body.department || 'B.E. (IT)').trim();
    const redirect = getSafeRedirect(body.redirect, '/projects');

    if (!name || name.length < 2) {
      return NextResponse.json(
        { success: false, message: 'Please enter your full name.' },
        { status: 422 }
      );
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { success: false, message: 'Please enter a valid email address.' },
        { status: 422 }
      );
    }
    if (!password || password.length < 6) {
      return NextResponse.json(
        { success: false, message: 'Password must be at least 6 characters long.' },
        { status: 422 }
      );
    }
    if (confirmPassword && password !== confirmPassword) {
      return NextResponse.json(
        { success: false, message: 'Passwords do not match.' },
        { status: 422 }
      );
    }

    // Do NOT allow creating a new account if this email is already registered as a Faculty/Mentor
    const existingFaculty = await queryOne<{ id: number }>(
      `SELECT id FROM faculty_registrations WHERE LOWER(TRIM(email)) = LOWER(TRIM($1)) LIMIT 1`,
      [email]
    );
    if (existingFaculty) {
      return NextResponse.json(
        {
          success: false,
          message:
            'This email is already registered as a Faculty/Mentor via the Faculty Form. New mentor accounts cannot be created here—please use Sign In.',
        },
        { status: 409 }
      );
    }

    const existingUser = await queryOne<{ id: number; role: string }>(
      `SELECT id, role FROM users WHERE LOWER(TRIM(email)) = LOWER(TRIM($1)) LIMIT 1`,
      [email]
    );
    if (existingUser) {
      const roleLower = (existingUser.role || '').toLowerCase().trim();
      if (roleLower !== 'student') {
        return NextResponse.json(
          {
            success: false,
            message: `This email is already registered as ${existingUser.role}. Please use Sign In instead.`,
          },
          { status: 409 }
        );
      }
      return NextResponse.json(
        {
          success: false,
          message: 'A student account with this email already exists. Please use Sign In.',
        },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const empId = `STU_${Date.now().toString(36).toUpperCase()}_${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const initials = computeInitials(name);
    const perms = getDefaultPermissions('Student');

    const inserted = await queryOne<{ id: number }>(
      `INSERT INTO users (
        user_id, emp_id, name, email, phone, role, designation, department,
        status, avatar_color, initials, password, permissions
      ) VALUES ($1, $2, $3, $4, $5, 'Student', 'Student Innovator', $6, 'Active', 'blue', $7, $8, $9)
      RETURNING id`,
      [email, empId, name, email, phone || null, department, initials, passwordHash, JSON.stringify(perms)]
    );

    const newUserId = inserted!.id;

    // Link any previously submitted project registrations or team member entries with this email
    await execute(
      `UPDATE projects p
       SET lead_user_id = $1
       FROM project_registrations pr
       WHERE pr.project_id = p.id
         AND LOWER(TRIM(COALESCE(pr.leader_email, ''))) = LOWER(TRIM($2))
         AND p.lead_user_id IS NULL`,
      [newUserId, email]
    ).catch(() => {});

    await execute(
      `UPDATE team_members
       SET user_id = $1
       WHERE LOWER(TRIM(COALESCE(email, ''))) = LOWER(TRIM($2))
         AND user_id IS NULL`,
      [newUserId, email]
    ).catch(() => {});

    const sessionId = crypto.randomUUID();
    const ip = (req.headers.get('x-forwarded-for') || '').slice(0, 64);
    const ua = (req.headers.get('user-agent') || '').slice(0, 500);

    await execute(
      `INSERT INTO user_sessions (session_id, user_id, ip_address, user_agent, last_activity)
       VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP)`,
      [sessionId, newUserId, ip, ua]
    );

    const token = await createSessionToken(newUserId, sessionId);
    const authUser = {
      id: newUserId,
      user_id: email,
      emp_id: empId,
      name,
      email,
      role: 'Student',
      designation: 'Student Innovator',
      department,
      avatar_img: null,
      avatar_color: 'blue',
      avatar_initials: initials,
      permissions: parsePermissions(JSON.stringify(perms), 'Student'),
      logged_in_at: new Date().toISOString(),
    };

    const res = NextResponse.json({
      success: true,
      message: 'Student account created! Signing you in...',
      redirect,
      user: authUser,
    });

    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: APP_CONFIG.sessionLifetimeMinutes * 60,
    });

    return res;
  } catch (err) {
    console.error('Signup error:', err);
    return NextResponse.json(
      { success: false, message: 'Internal server error during account creation.' },
      { status: 500 }
    );
  }
}
