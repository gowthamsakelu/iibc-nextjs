import { NextRequest, NextResponse } from 'next/server';
import { execute, query, queryOne } from '@/lib/db';
import { parseRequestBody } from '@/lib/request';
import bcrypt from 'bcryptjs';
import { getDefaultPermissions } from '@/lib/config';

export async function GET() {
  try {
    const faculty = await query(
      `SELECT id, emp_id, full_name, designation, department, specialization,
              experience_aum, email, contact_no, class_teacher_of, photo_data,
              status, created_at
       FROM faculty_registrations
       ORDER BY id DESC`
    );

    return NextResponse.json({
      success: true,
      total: faculty.length,
      data: faculty,
    });
  } catch (err: any) {
    console.error('Fetch faculty error:', err);
    return NextResponse.json(
      { success: false, error: err?.message || 'Failed to fetch registered faculty.' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await parseRequestBody(req);

    const fullName = String(body.full_name || body.name || '').trim();
    const empId = String(body.emp_id || body.empId || '').trim();
    const designation = String(body.designation || '').trim();
    const department = String(body.department || '').trim();
    const specialization = String(body.specialization || '').trim();
    const experienceAum = String(body.experience_aum || body.experience || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const contactNo = String(body.contact_no || body.phone || '').trim();
    const classTeacherOf = String(body.class_teacher_of || '').trim();
    const photoData = String(body.photo_data || body.photo || '').trim();

    // Mandatory validation: EVERYTHING must be filled
    if (!photoData) {
      return NextResponse.json({ success: false, error: 'Faculty photograph is required. Please upload your photo.' }, { status: 422 });
    }
    if (!fullName) {
      return NextResponse.json({ success: false, error: 'Full Name is required.' }, { status: 422 });
    }
    if (!empId) {
      return NextResponse.json({ success: false, error: 'Employee ID (EmpID) is required.' }, { status: 422 });
    }
    if (!designation) {
      return NextResponse.json({ success: false, error: 'Designation is required.' }, { status: 422 });
    }
    if (!department) {
      return NextResponse.json({ success: false, error: 'Department is required.' }, { status: 422 });
    }
    if (!specialization) {
      return NextResponse.json({ success: false, error: 'Specialization is required.' }, { status: 422 });
    }
    if (!experienceAum) {
      return NextResponse.json({ success: false, error: 'Year of Experience in AUM is required.' }, { status: 422 });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ success: false, error: 'A valid Email ID is required.' }, { status: 422 });
    }
    if (!contactNo || contactNo.length < 8) {
      return NextResponse.json({ success: false, error: 'A valid Contact Number is required.' }, { status: 422 });
    }
    if (!classTeacherOf) {
      return NextResponse.json({ success: false, error: 'Class Teacher of details is required (e.g. BE IT Div A or None if not assigned).' }, { status: 422 });
    }

    const ip = req.headers.get('x-forwarded-for') || '';

    // 1. Save into faculty_registrations table
    const facultyReg = await queryOne<{ id: number; created_at: string }>(
      `INSERT INTO faculty_registrations (
        full_name, emp_id, designation, department, specialization,
        experience_aum, email, contact_no, class_teacher_of, photo_data, status, ip_address
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'Active', $11)
      RETURNING id, created_at`,
      [
        fullName,
        empId,
        designation,
        department,
        specialization,
        experienceAum,
        email,
        contactNo,
        classTeacherOf,
        photoData,
        ip,
      ]
    );

    // 2. Also register or update in users directory as Faculty role so they appear in Admin Portal
    const existingUser = await queryOne<{ id: number; emp_id: string }>(
      `SELECT id, emp_id FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1`,
      [email]
    );

    const initials = fullName
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || '')
      .join('') || 'FC';

    const userEmpId = existingUser?.emp_id || empId;

    if (!existingUser) {
      const defaultHash = await bcrypt.hash('Faculty@123', 10);
      const perms = JSON.stringify(getDefaultPermissions('Faculty'));
      await execute(
        `INSERT INTO users (
          user_id, emp_id, name, email, phone, role, gender, designation, department,
          location, experience, status, avatar_img, avatar_color, initials, password, permissions, short_details
        ) VALUES ($1, $2, $3, $4, $5, 'Faculty', 'Male', $6, $7, 'Atharva University Mumbai', $8, 'Active', $9, 'maroon', $10, $11, $12, $13)`,
        [
          userEmpId,
          userEmpId,
          fullName,
          email,
          contactNo,
          designation,
          department,
          `${experienceAum} in AUM`,
          photoData,
          initials,
          defaultHash,
          perms,
          `Faculty at Atharva University Mumbai • ${designation} • Dept: ${department} • Specialization: ${specialization} • Experience: ${experienceAum} • Class Teacher: ${classTeacherOf}`,
        ]
      );
    } else {
      await execute(
        `UPDATE users SET
          name = $1, phone = $2, department = $3, experience = $4,
          designation = $5,
          avatar_img = COALESCE($6, avatar_img),
          short_details = $7,
          updated_at = CURRENT_TIMESTAMP
         WHERE id = $8`,
        [
          fullName,
          contactNo,
          department,
          `${experienceAum} in AUM`,
          designation,
          photoData || null,
          `Faculty at Atharva University Mumbai • ${designation} • Dept: ${department} • Specialization: ${specialization} • Experience: ${experienceAum} • Class Teacher: ${classTeacherOf}`,
          existingUser.id,
        ]
      );
    }

    // 3. Post a notification for Admins
    await execute(
      `INSERT INTO notifications (title, message, type, time_ago, is_read)
       VALUES ($1, $2, 'alert', 'Just now', FALSE)`,
      [
        `New Faculty Registration: ${fullName} (${designation})`,
        `${fullName} (${designation}) registered from ${department}. Emp ID: ${empId}. Specialization: ${specialization}. Phone: ${contactNo}`,
      ]
    );

    return NextResponse.json(
      {
        success: true,
        message: 'Faculty registration successfully submitted!',
        id: facultyReg?.id,
        faculty: {
          fullName,
          empId,
          designation,
          department,
          specialization,
          experienceAum,
          email,
          contactNo,
          classTeacherOf,
          photoData,
          submittedAt: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
        },
      },
      { status: 201 }
    );
  } catch (err: any) {
    console.error('Faculty registration error:', err);
    return NextResponse.json(
      { success: false, error: err?.message || 'Server error occurred while submitting faculty registration.' },
      { status: 500 }
    );
  }
}
