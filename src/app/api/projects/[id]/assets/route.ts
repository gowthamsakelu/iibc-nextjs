import { NextRequest, NextResponse } from 'next/server';
import { isSuperAdmin, requireAuth } from '@/lib/auth';
import { execute, queryOne } from '@/lib/db';
import { parseRequestBody } from '@/lib/request';
import type { ProjectAsset } from '@/lib/services/projects';

async function getAssets(projectId: number): Promise<ProjectAsset[]> {
  const row = await queryOne<{ allotted_assets: ProjectAsset[] | string | null }>(
    `SELECT allotted_assets FROM projects WHERE id = $1 LIMIT 1`,
    [projectId]
  );
  if (!row || !row.allotted_assets) return [];
  if (Array.isArray(row.allotted_assets)) return row.allotted_assets;
  try {
    return JSON.parse(row.allotted_assets);
  } catch {
    return [];
  }
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;
  if (!isSuperAdmin(auth.user)) {
    return NextResponse.json({ success: false, error: 'Allotted Assets are restricted to Super Admin.' }, { status: 403 });
  }
  const { id } = await context.params;
  const assets = await getAssets(Number(id));
  return NextResponse.json({ success: true, assets });
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;
  if (!isSuperAdmin(auth.user)) {
    return NextResponse.json({ success: false, error: 'Allotted Assets are restricted to Super Admin.' }, { status: 403 });
  }

  const { id } = await context.params;
  const projectId = Number(id);
  const body = await parseRequestBody(req);
  const name = String(body.name || '').trim();
  if (!name) {
    return NextResponse.json({ success: false, error: 'Asset name is required' }, { status: 422 });
  }

  const assets = await getAssets(projectId);
  const type = body.type === 'money' ? 'money' : 'hardware';
  const year = new Date().getFullYear();
  const seq = String(assets.length + 1).padStart(3, '0');
  const tagNumber =
    String(body.tag_number || '').trim() ||
    (type === 'money' ? `IIBC-GNT-${year}-${seq}` : `IIBC-AST-${year}-${seq}`);

  const asset: ProjectAsset = {
    id: `${type === 'money' ? 'GNT' : 'AST'}-${Date.now()}`,
    name,
    type,
    amount: body.amount ? String(body.amount) : undefined,
    category: body.category ? String(body.category) : type === 'money' ? 'Seed Grant' : 'Hardware',
    tag_number: tagNumber,
    allotted_to: body.allotted_to ? String(body.allotted_to) : 'Project Team',
    allotted_date:
      String(body.allotted_date || '').trim() ||
      new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
    status: String(body.status || 'Allotted'),
    specifications: String(body.specifications || body.notes || ''),
  };

  assets.push(asset);
  await execute(`UPDATE projects SET allotted_assets = $1::jsonb, updated_at = CURRENT_TIMESTAMP WHERE id = $2`, [
    JSON.stringify(assets),
    projectId,
  ]);

  return NextResponse.json({ success: true, asset, assets });
}
