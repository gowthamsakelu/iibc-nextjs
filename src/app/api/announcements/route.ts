import { NextRequest, NextResponse } from 'next/server';
import { isAdminOrSuperAdmin, isFaculty, isStudent, requireAuth, type AuthUser } from '@/lib/auth';
import { query, queryOne } from '@/lib/db';

function canCreateAnnouncement(user: AuthUser): boolean {
  if (isAdminOrSuperAdmin(user)) return true;
  const name = String(user.name || '').toLowerCase();
  const email = String(user.email || '').toLowerCase();
  const role = String(user.role || '').toLowerCase();
  const designation = String(user.designation || '').toLowerCase();
  const empId = String(user.emp_id || '').toUpperCase();

  if (
    empId === 'ADM-001' ||
    name.includes('gautam') ||
    email.includes('gautam') ||
    designation === 'gs' ||
    designation.includes('general secretary')
  ) {
    return true;
  }

  return (
    role.includes('head') ||
    role.includes('hod') ||
    designation.includes('head') ||
    designation.includes('hod') ||
    designation.includes('director') ||
    designation.includes('dean')
  );
}

function canApproveAnnouncement(user: AuthUser): boolean {
  if (isAdminOrSuperAdmin(user)) return true;
  const name = String(user.name || '').toLowerCase();
  return name.includes('sudhakar');
}

export async function GET(req: NextRequest) {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;

  const user = auth.user;
  const creator = canCreateAnnouncement(user);
  const approver = canApproveAnnouncement(user);
  const targetGroup = String(req.nextUrl.searchParams.get('target_group') || '').trim().toLowerCase();

  let groupFilterSql = '';
  let groupParams: unknown[] = [];

  if (targetGroup && targetGroup !== 'all') {
    groupFilterSql = `AND (COALESCE(target_group, 'all') = $1 OR COALESCE(target_group, 'all') = 'all')`;
    groupParams = [targetGroup];
  } else if (isStudent(user)) {
    groupFilterSql = `AND COALESCE(target_group, 'all') IN ('all', 'students')`;
  } else if (isFaculty(user)) {
    groupFilterSql = creator
      ? `AND COALESCE(target_group, 'all') IN ('all', 'faculty', 'council')`
      : `AND COALESCE(target_group, 'all') IN ('all', 'faculty')`;
  }

  const rows =
    creator || approver
      ? await query(
          `SELECT id, title, message, is_important, is_confidential, status, target_group, approved_at, created_at
           FROM announcements
           WHERE status <> 'Rejected' ${groupFilterSql}
           ORDER BY CASE WHEN status = 'Pending Approval' THEN 0 ELSE 1 END, id DESC
           LIMIT 50`,
          groupParams
        )
      : await query(
          `SELECT id, title, message, is_important, is_confidential, status, target_group, approved_at, created_at
           FROM announcements
           WHERE status = 'Approved' ${groupFilterSql}
           ORDER BY id DESC
           LIMIT 50`,
          groupParams
        );

  const announcements = rows.map((r) => ({
    id: Number(r.id),
    title: String(r.title || ''),
    message: String(r.message || ''),
    is_important: Boolean(r.is_important),
    is_confidential: r.is_confidential !== false,
    status: String(r.status || 'Pending Approval'),
    target_group: String(r.target_group || 'all'),
    approved_at: r.approved_at || null,
    created_at: r.created_at || null,
  }));

  return NextResponse.json({
    success: true,
    can_create: creator,
    can_approve: approver,
    announcements,
  });
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;

  const user = auth.user;
  if (!canCreateAnnouncement(user)) {
    return NextResponse.json(
      {
        success: false,
        error: 'Only GS and designated School/Project Heads can draft announcements.',
      },
      { status: 403 }
    );
  }

  const body = await req.json().catch(() => ({}));
  const title = String(body.title || '').trim();
  const message = String(body.message || '').trim();
  const isImportant = body.is_important !== false;
  const isConfidential = body.is_confidential !== false;
  const targetGroup = String(body.target_group || 'all').trim().toLowerCase() || 'all';
  const isSuper =
    String(user.role || '').toLowerCase().includes('super admin') ||
    user.emp_id === 'IIBC_SUPERADMIN';
  const initialStatus = isSuper && body.publish_now === true ? 'Approved' : 'Pending Approval';

  if (!title || !message) {
    return NextResponse.json(
      { success: false, error: 'Announcement title and message are required.' },
      { status: 422 }
    );
  }

  const inserted = await queryOne(
    `INSERT INTO announcements (
      title, message, is_important, is_confidential, status, target_group, created_by_id, created_by_role,
      approved_by_id, approved_by_name, approved_at
    ) VALUES (
      $1, $2, $3, $4, $5, $6, $7, $8,
      $9, $10, CASE WHEN $5 = 'Approved' THEN CURRENT_TIMESTAMP ELSE NULL END
    )
    RETURNING id, title, message, is_important, is_confidential, status, target_group, approved_at, created_at`,
    [
      title.slice(0, 200),
      message,
      isImportant,
      isConfidential,
      initialStatus,
      targetGroup.slice(0, 50),
      user.id,
      user.designation || user.role || 'Head',
      initialStatus === 'Approved' ? user.id : null,
      initialStatus === 'Approved' ? user.name : null,
    ]
  );

  return NextResponse.json({
    success: true,
    message: 'Announcement submitted and is Waiting for Admin Approval.',
    announcement: inserted,
  });
}
