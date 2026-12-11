import { NextRequest, NextResponse } from 'next/server';
import { isAdminOrSuperAdmin, requireAuth } from '@/lib/auth';
import { execute, query } from '@/lib/db';
import { normalizeAndValidateEmails, sendBulkNotificationEmails } from '@/lib/mailer';
import { parseRequestBody } from '@/lib/request';

type TargetGroup = 'all_students' | 'all_faculty' | 'all_members' | 'selected_users' | 'user_group';

export async function POST(req: NextRequest) {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;

  if (!isAdminOrSuperAdmin(auth.user)) {
    return NextResponse.json(
      { success: false, error: 'Only authorized administrators can send bulk notifications.' },
      { status: 403 }
    );
  }

  const body = await parseRequestBody(req);
  const title = String(body.title || '').trim();
  const message = String(body.message || '').trim();
  const targetGroup = String(body.target_group || 'all_members').trim().toLowerCase() as TargetGroup;
  const isImportant = Boolean(body.is_important);

  if (!title || !message) {
    return NextResponse.json(
      { success: false, error: 'Notification title and message are required.' },
      { status: 422 }
    );
  }

  const rawEmails: string[] = [];

  if (targetGroup === 'all_students') {
    const rows = await query<{ email: string }>(
      `SELECT DISTINCT LOWER(TRIM(email)) AS email
       FROM users
       WHERE COALESCE(status, 'Active') = 'Active'
         AND LOWER(TRIM(COALESCE(role, ''))) = 'student'
         AND COALESCE(TRIM(email), '') <> ''`
    );
    rawEmails.push(...rows.map((r) => r.email));
  } else if (targetGroup === 'all_faculty') {
    const rows = await query<{ email: string }>(
      `SELECT DISTINCT LOWER(TRIM(email)) AS email
       FROM users
       WHERE COALESCE(status, 'Active') = 'Active'
         AND LOWER(TRIM(COALESCE(role, ''))) IN ('faculty', 'mentor')
         AND COALESCE(TRIM(email), '') <> ''`
    );
    rawEmails.push(...rows.map((r) => r.email));
  } else if (targetGroup === 'all_members') {
    const [userRows, teamRows] = await Promise.all([
      query<{ email: string }>(
        `SELECT DISTINCT LOWER(TRIM(email)) AS email
         FROM users
         WHERE COALESCE(status, 'Active') = 'Active'
           AND COALESCE(TRIM(email), '') <> ''`
      ),
      query<{ email: string }>(
        `SELECT DISTINCT LOWER(TRIM(email)) AS email
         FROM team_members
         WHERE COALESCE(TRIM(email), '') <> ''`
      ).catch(() => []),
    ]);
    rawEmails.push(...userRows.map((r) => r.email), ...teamRows.map((r) => r.email));
  } else if (targetGroup === 'selected_users') {
    const userIds = Array.isArray(body.user_ids)
      ? body.user_ids.map((v: unknown) => Number(v)).filter((n: number) => Number.isInteger(n) && n > 0)
      : [];
    if (userIds.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Please select at least one recipient user.' },
        { status: 422 }
      );
    }
    const rows = await query<{ email: string }>(
      `SELECT DISTINCT LOWER(TRIM(email)) AS email
       FROM users
       WHERE id = ANY($1::int[])
         AND COALESCE(status, 'Active') = 'Active'
         AND COALESCE(TRIM(email), '') <> ''`,
      [userIds]
    );
    rawEmails.push(...rows.map((r) => r.email));
  } else if (targetGroup === 'user_group') {
    const roleFilter = String(body.role || '').trim().toLowerCase();
    const deptFilter = String(body.department || '').trim().toLowerCase();
    if (!roleFilter && !deptFilter) {
      return NextResponse.json(
        { success: false, error: 'Please specify a role or department for user_group notifications.' },
        { status: 422 }
      );
    }
    const rows = await query<{ email: string }>(
      `SELECT DISTINCT LOWER(TRIM(email)) AS email
       FROM users
       WHERE COALESCE(status, 'Active') = 'Active'
         AND COALESCE(TRIM(email), '') <> ''
         AND ($1 = '' OR LOWER(TRIM(COALESCE(role, ''))) = $1)
         AND ($2 = '' OR LOWER(TRIM(COALESCE(department, ''))) = $2)`,
      [roleFilter, deptFilter]
    );
    rawEmails.push(...rows.map((r) => r.email));
  } else {
    return NextResponse.json(
      { success: false, error: 'Invalid target_group specified.' },
      { status: 422 }
    );
  }

  const validRecipients = normalizeAndValidateEmails(rawEmails);
  if (validRecipients.length === 0) {
    return NextResponse.json(
      { success: false, error: 'No valid active recipient email addresses found in the database for this group.' },
      { status: 404 }
    );
  }

  await execute(
    `INSERT INTO notifications (title, message, type, time_ago, is_read)
     VALUES ($1, $2, $3, 'Just now', FALSE)`,
    [title.slice(0, 255), `${message} (Sent to ${validRecipients.length} recipients)`, isImportant ? 'Important' : 'alert']
  ).catch(() => {});

  const mailRes = await sendBulkNotificationEmails({
    recipients: validRecipients,
    subject: `${isImportant ? '[Important] ' : ''}AUM CRM Alert: ${title}`,
    title,
    bodyHtml: `
      <p>${message.replace(/\n/g, '<br/>')}</p>
      <p style="margin-top: 12px; font-size: 12px; color: #64748B;">Sent by <strong>${auth.user.name}</strong> via AUM CRM (Powered By IIBC).</p>
    `,
  });

  return NextResponse.json({
    success: true,
    sent: mailRes.sent,
    recipient_count: validRecipients.length,
    reason: mailRes.reason,
  });
}
