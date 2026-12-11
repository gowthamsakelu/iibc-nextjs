import { NextRequest, NextResponse } from 'next/server';
import { requirePermission } from '@/lib/auth';
import { buildIibcEmailHtml, sendMailSafe } from '@/lib/mailer';
import { parseRequestBody } from '@/lib/request';
import { createUser, getUserCounts, listUsers } from '@/lib/services/users';

export async function GET(req: NextRequest) {
  const auth = await requirePermission('administration', 'user_roles', 'view');
  if ('response' in auth) return auth.response;

  const role = req.nextUrl.searchParams.get('role') || 'All';
  const search = req.nextUrl.searchParams.get('search') || '';
  const [users, counts] = await Promise.all([listUsers(role, search), getUserCounts()]);

  return NextResponse.json({ success: true, users, counts });
}

export async function POST(req: NextRequest) {
  const auth = await requirePermission('administration', 'user_roles', 'add');
  if ('response' in auth) return auth.response;

  const body = await parseRequestBody(req);
  const res = await createUser(body);
  if (!res.ok) {
    return NextResponse.json({ success: false, errors: res.errors }, { status: 422 });
  }
  const createdEmail = String(res.user?.email || body.email || '').trim();
  if (createdEmail && createdEmail.includes('@')) {
    const createdName = String(res.user?.name || body.name || 'Member').trim();
    const createdRole = String(res.user?.role || body.role || 'Member').trim();
    const loginId = String(res.user?.emp_id || res.user?.user_id || createdEmail).trim();
    sendMailSafe({
      to: createdEmail,
      subject: `Welcome to AUM CRM — Account Created (${createdRole})`,
      html: buildIibcEmailHtml({
        title: 'Your AUM CRM Account is Ready',
        greeting: `Hello <strong>${createdName}</strong>,`,
        bodyHtml: `
          <p>Your account on the <strong>Atharva University Mumbai — AUM CRM (Powered By IIBC)</strong> has been created.</p>
          <p><strong>Role:</strong> ${createdRole}<br/><strong>Login ID / Email:</strong> ${loginId}</p>
          <p>You can now sign in to track projects, announcements, evaluations, and funding updates.</p>
        `,
        ctaLabel: 'Open AUM CRM',
        ctaUrl: `${(process.env.NEXT_PUBLIC_APP_URL || req.nextUrl.origin || '').replace(/\/$/, '')}/login`,
      }),
    });
  }
  const counts = await getUserCounts();
  return NextResponse.json({ success: true, user: res.user, counts }, { status: 201 });
}
