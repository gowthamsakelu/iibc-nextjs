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

const ALLOWED_SIGNUP_ROLES = new Set(['Student', 'Faculty', 'Committee']);

export async function POST(req: NextRequest) {
  try {
    const body = await parseRequestBody(req);
    const role: string = 'Student';

    const name = String(body.name || body.full_name || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    const confirmPassword = String(body.confirm_password || '');
    const phone = String(body.phone || body.contact_no || '').trim();
    const department = String(body.department || '').trim();
    const academicYear = String(body.academic_year || '').trim();
    const rollNo = String(body.roll_number || body.roll_no || '').trim();
    const photoData = String(body.photo_data || body.avatar_img || '').trim();

    // Faculty-specific fields
    const facultyEmpId = String(body.emp_id || '').trim();
    const designation = String(body.designation || '').trim();
    const specialization = String(body.specialization || '').trim();
    const experienceAum = String(body.experience_aum || '').trim();
    const classTeacherOf = String(body.class_teacher_of || '').trim();

    const redirect = getSafeRedirect(body.redirect, '/projects');

    if (!name || name.length < 2) {
      return NextResponse.json(
        { success: false, message: 'Please enter your full name.' },
        { status: 422 }
      );
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.(org|edu\.in|in)$/i.test(email)) {
      return NextResponse.json(
        {
          success: false,
          message:
            'Only institutional emails ending in .org, .edu.in, or .in are accepted (personal emails are not allowed).',
        },
        { status: 422 }
      );
    }
    if (!password || password.length < 6) {
      return NextResponse.json(
        { success: false, message: 'Password must be at least 6 characters long.' },
        { status: 422 }
      );
    }
    if (password !== confirmPassword) {
      return NextResponse.json(
        { success: false, message: 'Passwords do not match.' },
        { status: 422 }
      );
    }

    if (role === 'Student') {
      if (!photoData || !rollNo || !department || !academicYear || !phone) {
        return NextResponse.json(
          {
            success: false,
            message:
              'For Student registration, Photo, Full Name, Roll No., Department, Academic Year, Contact Number, Email Id, and Password are all mandatory.',
          },
          { status: 422 }
        );
      }
    } else if (role === 'Faculty') {
      if (!photoData || !facultyEmpId || !designation || !department || !specialization || !experienceAum || !phone) {
        return NextResponse.json(
          {
            success: false,
            message:
              'For Faculty registration, Photo, Full Name, Employee ID, Designation, Department, Specialization, Experience at AUM, Contact Number, Email Id, and Password are required.',
          },
          { status: 422 }
        );
      }
    } else if (role === 'Committee') {
      if (!department || !phone) {
        return NextResponse.json(
          {
            success: false,
            message: 'Department and Contact Number are required for Committee registration.',
          },
          { status: 422 }
        );
      }
    }

    const existingUser = await queryOne<{ id: number; role: string }>(
      `SELECT id, role FROM users WHERE LOWER(TRIM(email)) = LOWER(TRIM($1)) LIMIT 1`,
      [email]
    );
    if (existingUser) {
      return NextResponse.json(
        {
          success: false,
          message: `This email is already registered as ${existingUser.role}. Please use Sign In instead.`,
        },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const baseEmpId =
      role === 'Faculty'
        ? facultyEmpId
        : role === 'Student'
          ? rollNo
          : `COM_${Date.now().toString(36).toUpperCase()}_${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

    // Ensure emp_id uniqueness
    const dupEmp = await queryOne<{ id: number }>(
      `SELECT id FROM users WHERE LOWER(TRIM(emp_id)) = LOWER(TRIM($1)) LIMIT 1`,
      [baseEmpId]
    );
    const finalEmpId = dupEmp
      ? `${baseEmpId}_${crypto.randomBytes(2).toString('hex').toUpperCase()}`
      : baseEmpId;

    const initials = computeInitials(name);
    const permRole = role === 'Committee' ? 'Faculty' : role;
    const perms = getDefaultPermissions(permRole);
    const userDesignation =
      role === 'Faculty'
        ? designation
        : role === 'Committee'
          ? 'Committee Member'
          : academicYear || 'Student Innovator';
    const shortDetails =
      role === 'Faculty'
        ? [specialization, classTeacherOf ? `Class Teacher: ${classTeacherOf}` : '']
            .filter(Boolean)
            .join(' • ')
        : role === 'Student'
          ? `Roll No: ${rollNo} • Academic Year: ${academicYear}`
          : 'Committee Member';

    const avatarColor = role === 'Faculty' ? 'purple' : role === 'Committee' ? 'emerald' : 'blue';

    const inserted = await queryOne<{ id: number }>(
      `INSERT INTO users (
        user_id, emp_id, name, email, phone, role, designation, department,
        experience, short_details, status, avatar_img, avatar_color, initials, password, permissions
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'Active', $11, $12, $13, $14, $15)
      RETURNING id`,
      [
        email,
        finalEmpId,
        name,
        email,
        phone || null,
        role,
        userDesignation,
        department || 'B.E. (IT)',
        role === 'Faculty' ? experienceAum : null,
        shortDetails || null,
        photoData || null,
        avatarColor,
        initials,
        passwordHash,
        JSON.stringify(perms),
      ]
    );

    const newUserId = inserted!.id;

    if (role === 'Faculty') {
      await execute(
        `INSERT INTO faculty_registrations (
          full_name, emp_id, designation, department, specialization,
          experience_aum, email, contact_no, class_teacher_of, photo_data
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        ON CONFLICT DO NOTHING`,
        [
          name,
          facultyEmpId,
          designation,
          department,
          specialization,
          experienceAum,
          email,
          phone,
          classTeacherOf || null,
          photoData || null,
        ]
      ).catch(() => {});
    }

    if (role === 'Student') {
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
    }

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
      emp_id: finalEmpId,
      name,
      email,
      role,
      designation: userDesignation,
      department: department || 'B.E. (IT)',
      avatar_img: photoData || null,
      avatar_color: avatarColor,
      avatar_initials: initials,
      permissions: parsePermissions(JSON.stringify(perms), role),
      logged_in_at: new Date().toISOString(),
    };

    const res = NextResponse.json({
      success: true,
      message: `${role} account created! Signing you in...`,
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
