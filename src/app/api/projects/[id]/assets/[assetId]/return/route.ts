import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { execute, queryOne } from '@/lib/db';
import { parseRequestBody } from '@/lib/request';
import type { ProjectAsset } from '@/lib/services/projects';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string; assetId: string }> }
) {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;

  const { id, assetId } = await context.params;
  const projectId = Number(id);
  const body = await parseRequestBody(req);
  const row = await queryOne<{ allotted_assets: ProjectAsset[] | string | null }>(
    `SELECT allotted_assets FROM projects WHERE id = $1 LIMIT 1`,
    [projectId]
  );

  let assets: ProjectAsset[] = [];
  if (row?.allotted_assets) {
    assets = Array.isArray(row.allotted_assets)
      ? row.allotted_assets
      : JSON.parse(String(row.allotted_assets));
  }

  assets = assets.map((a) => {
    if (String(a.id) === String(assetId)) {
      const nextStatus = a.status === 'Returned' ? 'Allotted' : 'Returned';
      return {
        ...a,
        status: nextStatus,
        returned_date:
          nextStatus === 'Returned'
            ? String(body.return_date || new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }))
            : undefined,
      };
    }
    return a;
  });

  await execute(`UPDATE projects SET allotted_assets = $1::jsonb, updated_at = CURRENT_TIMESTAMP WHERE id = $2`, [
    JSON.stringify(assets),
    projectId,
  ]);

  return NextResponse.json({ success: true, assets });
}
