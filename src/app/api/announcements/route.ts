import { NextRequest, NextResponse } from 'next/server';
import { isAdminOrSuperAdmin, requireAuth, type AuthUser } from '@/lib/auth';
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

export async function GET() {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;

  const user = auth.user;
  const creator = canCreateAnnouncement(user);
  const approver = canApproveAnnouncement(user);

  const rows =
    creator || approver
      ? await query(
          `SELECT id, title, message, is_important, is_confidential, status, approved_at, created_at
           FROM announcements
           WHERE status <> 'Rejected'
           ORDER BY CASE WHEN status = 'Pending Approval' THEN 0 ELSE 1 END, id DESC
           LIMIT 50`
        )
      : await query(
          `SELECT id, title, message, is_important, is_confidential, status, approved_at, created_at
           FROM announcements
           WHERE status = 'Approved'
           ORDER BY id DESC
           LIMIT 50`
        );

  const announcements = rows.map((r) => ({
    id: Number(r.id),
    title: String(r.title || ''),
    message: String(r.message || ''),
    is_important: Boolean(r.is_important),
    is_confidential: r.is_confidential !== false,
    status: String(r.status || 'Pending Approval'),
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

  if (!title || !message) {
    return NextResponse.json(
      { success: false, error: 'Announcement title and message are required.' },
      { status: 422 }
    );
  }

  // Always enters Waiting for Admin Approval workflow (never publishes live immediately)
  const inserted = await queryOne(
    `INSERT INTO announcements (
      title, message, is_important, is_confidential, status, created_by_id, created_by_role
    ) VALUES ($1, $2, $3, $4, 'Pending Approval', $5, $6)
    RETURNING id, title, message, is_important, is_confidential, status, approved_at, created_at`,
    [
      title.slice(0, 200),
      message,
      isImportant,
      isConfidential,
      user.id,
      user.designation || user.role || 'Head',
    ]
  );

  return NextResponse.json({
    success: true,
    message: 'Announcement submitted and is Waiting for Admin Approval.',
    announcement: inserted,
  });
}
