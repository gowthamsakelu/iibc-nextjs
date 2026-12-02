import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { parseRequestBody } from '@/lib/request';
import { createProject, getProjectCounts, listProjects } from '@/lib/services/projects';

export async function GET(req: NextRequest) {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;

  const sp = req.nextUrl.searchParams;
  const [data, counts] = await Promise.all([
    listProjects(
      {
        stage: sp.get('stage') || 'All',
        search: sp.get('search') || '',
        department: sp.get('department') || '',
        category: sp.get('category') || '',
        archived: sp.get('archived') || '',
      },
      auth.user
    ),
    getProjectCounts(auth.user),
  ]);

  return NextResponse.json({ success: true, data, counts });
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;

  const body = await parseRequestBody(req);
  const res = await createProject(body, auth.user.name, auth.user);
  if (!res.ok) {
    return NextResponse.json({ success: false, errors: res.errors }, { status: 422 });
  }
  return NextResponse.json({ success: true, id: res.id, project: res.project }, { status: 201 });
}
