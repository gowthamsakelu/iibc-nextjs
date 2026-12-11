import { NextRequest, NextResponse } from 'next/server';
import { isAdminOrSuperAdmin, isFaculty, isStudent, requireAuth, type AuthUser } from '@/lib/auth';
import { execute, query, queryOne } from '@/lib/db';
import { buildIibcEmailHtml, sendMailSafe } from '@/lib/mailer';

let announcementsSchemaReady = false;
async function ensureAnnouncementsTable() {
  if (announcementsSchemaReady) return;
  await execute(`
    CREATE TABLE IF NOT EXISTS announcements (
      id SERIAL PRIMARY KEY,
      title VARCHAR(200) NOT NULL,
      message TEXT NOT NULL,
      is_important BOOLEAN NOT NULL DEFAULT TRUE,
      is_confidential BOOLEAN NOT NULL DEFAULT TRUE,
      status VARCHAR(40) NOT NULL DEFAULT 'Pending Approval',
      target_group VARCHAR(50) DEFAULT 'all',
      created_by_id INT,
      created_by_role VARCHAR(100),
      approved_by_id INT,
      approved_by_name VARCHAR(150),
      approved_at TIMESTAMP,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
  await execute(`ALTER TABLE announcements ADD COLUMN IF NOT EXISTS target_group VARCHAR(50) DEFAULT 'all'`).catch(() => {});
  await execute(`ALTER TABLE announcements ADD COLUMN IF NOT EXISTS category VARCHAR(50) DEFAULT 'Updates'`).catch(() => {});
  await execute(`ALTER TABLE announcements ADD COLUMN IF NOT EXISTS deadline VARCHAR(100)`).catch(() => {});
  await execute(`ALTER TABLE announcements ADD COLUMN IF NOT EXISTS key_details TEXT`).catch(() => {});
  await execute(`ALTER TABLE announcements ADD COLUMN IF NOT EXISTS image_url TEXT`).catch(() => {});
  await execute(`ALTER TABLE announcements ADD COLUMN IF NOT EXISTS attachment_name VARCHAR(255)`).catch(() => {});
  await execute(`ALTER TABLE announcements ADD COLUMN IF NOT EXISTS attachment_size VARCHAR(64)`).catch(() => {});
  await execute(`ALTER TABLE announcements ADD COLUMN IF NOT EXISTS attachment_url TEXT`).catch(() => {});

  await execute(`DELETE FROM announcements WHERE LOWER(TRIM(title)) = 'testing'`).catch(() => {});
  const countRow = await queryOne<{ cnt: number }>(`SELECT COUNT(*)::int AS cnt FROM announcements`);
  if ((countRow?.cnt ?? 0) === 0) {
    await execute(
      `INSERT INTO announcements (
        title, message, is_important, is_confidential, status, target_group, category, deadline,
        key_details, image_url, attachment_name, attachment_size, attachment_url,
        created_by_role, approved_by_name, approved_at
      ) VALUES
      (
        'Campus Placement Drive – Registration Open',
        $1,
        TRUE, FALSE, 'Approved', 'all', 'Updates', '20 Jan 2026',
        $2,
        '/assets/images/atharva_university_logo.jpg',
        'Placement_Circular.pdf',
        '1.2 MB',
        '/api/announcements',
        'TPO',
        'Sudhakar Jadhav',
        CURRENT_TIMESTAMP
      ),
      (
        'Industry Expert Session – Emerging Tech Careers',
        'Join us for an exclusive session with industry experts on emerging technologies, AI product engineering, and career readiness for pre-final and final year students.',
        FALSE, FALSE, 'Approved', 'students', 'Updates', '25 Jan 2026',
        $3,
        NULL, NULL, NULL, NULL,
        'TPO',
        'Sudhakar Jadhav',
        CURRENT_TIMESTAMP
      ),
      (
        'Inauguration of Innovation Lab',
        'We are excited to inaugurate the new Innovation Lab at Atharva University Mumbai, equipped with prototyping workstations, IoT kits, and dedicated startup mentoring spaces.',
        FALSE, FALSE, 'Approved', 'all', 'Circulars', NULL,
        $4,
        NULL, NULL, NULL, NULL,
        'TPO',
        'Sudhakar Jadhav',
        CURRENT_TIMESTAMP
      )`,
      [
        'Dear Students,\n\nWe are pleased to announce that registrations are now open for the upcoming Campus Placement Drive at Atharva University Mumbai. This drive brings together leading companies from the industry to offer exciting career opportunities for our students across multiple domains, including Software Development, Data Analytics, Operations, Marketing, Finance, and more.\n\nAll eligible students are encouraged to register within the given deadline and make the most of this opportunity. The drive will include pre-placement talks, technical and HR interview rounds, and final selection as per the company process.',
        JSON.stringify([
          'Registration Deadline: 20 Jan 2026',
          'Eligibility: Final Year / Pre-Final Year Students',
          'Mode: On-Campus',
          'Participating Companies: Leading Industry Partners',
        ]),
        JSON.stringify([
          'Registration Deadline: 25 Jan 2026',
          'Audience: Pre-Final & Final Year Students',
          'Venue: Main Auditorium, Atharva University Mumbai',
        ]),
        JSON.stringify([
          'Access: All Registered IIBC Startup Teams',
          'Facilities: Hardware Prototyping, IoT & Cloud Workstations',
        ]),
      ]
    ).catch(() => {});
  }

  announcementsSchemaReady = true;
}

function canCreateAnnouncement(user: AuthUser): boolean {
  return isAdminOrSuperAdmin(user);
}

function canApproveAnnouncement(user: AuthUser): boolean {
  if (isAdminOrSuperAdmin(user)) return true;
  const name = String(user.name || '').toLowerCase();
  return name.includes('sudhakar');
}

export async function GET(req: NextRequest) {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;

  try {
    await ensureAnnouncementsTable();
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
  } else if (String(user.role || '').toLowerCase().trim() === 'staff') {
    groupFilterSql = `AND COALESCE(target_group, 'all') IN ('all', 'admin_staff')`;
  }

    const rows =
      creator || approver
        ? await query(
            `SELECT a.id, a.title, a.message, a.is_important, a.is_confidential, a.status, a.target_group,
                    a.category, a.deadline, a.key_details, a.image_url, a.attachment_name, a.attachment_size, a.attachment_url,
                    a.created_by_role, a.approved_by_name,
                    COALESCE(u.name, 'IIBC Administration') AS sender_name,
                    COALESCE(u.department, '') AS sender_department,
                    u.avatar_img AS sender_avatar, a.approved_at, a.created_at
             FROM announcements a
             LEFT JOIN users u ON u.id = a.created_by_id
             WHERE a.status <> 'Rejected' ${groupFilterSql}
             ORDER BY CASE WHEN a.status = 'Pending Approval' THEN 0 ELSE 1 END, a.id DESC
             LIMIT 50`,
            groupParams
          )
        : await query(
            `SELECT a.id, a.title, a.message, a.is_important, a.is_confidential, a.status, a.target_group,
                    a.category, a.deadline, a.key_details, a.image_url, a.attachment_name, a.attachment_size, a.attachment_url,
                    a.created_by_role, a.approved_by_name,
                    COALESCE(u.name, 'IIBC Administration') AS sender_name,
                    COALESCE(u.department, '') AS sender_department,
                    u.avatar_img AS sender_avatar, a.approved_at, a.created_at
             FROM announcements a
             LEFT JOIN users u ON u.id = a.created_by_id
             WHERE a.status = 'Approved' ${groupFilterSql}
             ORDER BY a.id DESC
             LIMIT 50`,
            groupParams
          );

    const announcements = rows.map((r) => {
      const roleStr = String(r.created_by_role || '').toLowerCase();
      const isSuperSender = roleStr.includes('super admin') || roleStr.includes('chancellor');
      const fallbackAvatar = isSuperSender
        ? '/assets/images/atharva_university_logo.jpg'
        : '/assets/images/iibc_logo.png';
      let parsedKeyDetails: string[] = [];
      if (r.key_details) {
        try {
          const parsed = JSON.parse(String(r.key_details));
          if (Array.isArray(parsed)) {
            parsedKeyDetails = parsed.map((x) => String(x || '').trim()).filter(Boolean);
          }
        } catch {
          parsedKeyDetails = String(r.key_details)
            .split(/\r?\n/)
            .map((x) => x.replace(/^[-•*]\s*/, '').trim())
            .filter(Boolean);
        }
      }
      return {
        id: Number(r.id),
        title: String(r.title || ''),
        message: String(r.message || ''),
        is_important: Boolean(r.is_important),
        is_confidential: r.is_confidential !== false,
        status: String(r.status || 'Pending Approval'),
        target_group: String(r.target_group || 'all'),
        category: String(r.category || 'Updates'),
        deadline: r.deadline ? String(r.deadline) : null,
        key_details: parsedKeyDetails,
        image_url: r.image_url ? String(r.image_url) : null,
        attachment_name: r.attachment_name ? String(r.attachment_name) : null,
        attachment_size: r.attachment_size ? String(r.attachment_size) : null,
        attachment_url: r.attachment_url ? String(r.attachment_url) : null,
        created_by_role: String(r.created_by_role || 'Administration'),
        approved_by_name: r.approved_by_name ? String(r.approved_by_name) : null,
        sender_name: String(r.sender_name || 'IIBC Administration'),
        sender_department: String(r.sender_department || ''),
        sender_avatar: (r.sender_avatar ? String(r.sender_avatar) : null) || fallbackAvatar,
        is_super_sender: isSuperSender,
        approved_at: r.approved_at || null,
        created_at: r.created_at || null,
      };
    });

  return NextResponse.json({
    success: true,
    can_create: creator,
    can_approve: approver,
    announcements,
  });
  } catch (err) {
    console.error('GET /api/announcements error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to load announcements.' },
      { status: 500 }
    );
  }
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

  try {
    await ensureAnnouncementsTable();
    const body = await req.json().catch(() => ({}));
    const title = String(body.title || '').trim();
    const message = String(body.message || '').trim();
    const isImportant = body.is_important !== false;
    const isConfidential = body.is_confidential !== false;
    const targetGroup = String(body.target_group || 'all').trim().toLowerCase() || 'all';
    const category = String(body.category || 'Updates').trim() || 'Updates';
    const deadline = String(body.deadline || '').trim() || null;
    const keyDetailsRaw = Array.isArray(body.key_details)
      ? JSON.stringify(body.key_details.map((x: unknown) => String(x || '').trim()).filter(Boolean))
      : String(body.key_details || '').trim() || null;
    const imageUrl = String(body.image_url || '').trim() || null;
    const attachmentName = String(body.attachment_name || '').trim() || null;
    const attachmentSize = String(body.attachment_size || '').trim() || null;
    const attachmentUrl = String(body.attachment_url || '').trim() || null;
    const isSuper =
      String(user.role || '').toLowerCase().includes('super admin') ||
      user.emp_id === 'IIBC_SUPERADMIN';
    const initialStatus = isSuper && body.publish_now === true ? 'Approved' : 'Pending Approval';
    const approvedAt = initialStatus === 'Approved' ? new Date() : null;

    if (!title || !message) {
      return NextResponse.json(
        { success: false, error: 'Announcement title and message are required.' },
        { status: 422 }
      );
    }

    const inserted = await queryOne(
      `INSERT INTO announcements (
        title, message, is_important, is_confidential, status, target_group, category, deadline,
        key_details, image_url, attachment_name, attachment_size, attachment_url,
        created_by_id, created_by_role, approved_by_id, approved_by_name, approved_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)
      RETURNING id, title, message, is_important, is_confidential, status, target_group, category, deadline, key_details, image_url, attachment_name, attachment_size, attachment_url, approved_at, created_at`,
      [
        title.slice(0, 200),
        message,
        isImportant,
        isConfidential,
        initialStatus,
        targetGroup.slice(0, 50),
        category.slice(0, 50),
        deadline ? deadline.slice(0, 100) : null,
        keyDetailsRaw,
        imageUrl,
        attachmentName ? attachmentName.slice(0, 255) : null,
        attachmentSize ? attachmentSize.slice(0, 64) : null,
        attachmentUrl,
        user.id,
        user.designation || user.role || 'Head',
        initialStatus === 'Approved' ? user.id : null,
        initialStatus === 'Approved' ? user.name : null,
        approvedAt,
      ]
    );

    if (initialStatus === 'Approved') {
      const roleClause =
        targetGroup === 'students'
          ? `AND LOWER(TRIM(COALESCE(role, ''))) = 'student'`
          : targetGroup === 'faculty'
          ? `AND LOWER(TRIM(COALESCE(role, ''))) IN ('faculty', 'mentor')`
          : '';
      query<{ email: string }>(
        `SELECT DISTINCT LOWER(TRIM(email)) AS email FROM users WHERE COALESCE(status, 'Active') = 'Active' AND COALESCE(TRIM(email), '') <> '' ${roleClause} LIMIT 500`
      )
        .then((rows) => {
          const emails = rows.map((r) => r.email).filter((e) => e && e.includes('@'));
          if (emails.length === 0) return;
          sendMailSafe({
            bcc: emails,
            subject: `${isImportant ? '[Important] ' : ''}IIBC Announcement: ${title}`,
            html: buildIibcEmailHtml({
              title,
              bodyHtml: `<p>${message.replace(/\n/g, '<br/>')}</p>${deadline ? `<p style="color:#B91C1C;font-weight:700;">Deadline: ${deadline}</p>` : ''}`,
            }),
          });
        })
        .catch(() => {});
    }

    return NextResponse.json({
      success: true,
      message:
        initialStatus === 'Approved'
          ? 'Announcement published live.'
          : 'Announcement submitted and is Waiting for Admin Approval.',
      announcement: inserted,
    });
  } catch (err) {
    console.error('POST /api/announcements error:', err);
    return NextResponse.json(
      { success: false, error: 'Database error while saving announcement.' },
      { status: 500 }
    );
  }
}
