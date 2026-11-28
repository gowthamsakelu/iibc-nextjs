import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { execute, queryOne } from '@/lib/db';
import type { ProjectAsset } from '@/lib/services/projects';

async function handleDeleteAsset(projectId: number, assetId: string) {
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
  assets = assets.filter((a) => String(a.id) !== String(assetId));
  await execute(`UPDATE projects SET allotted_assets = $1::jsonb, updated_at = CURRENT_TIMESTAMP WHERE id = $2`, [
    JSON.stringify(assets),
    projectId,
  ]);
  return NextResponse.json({ success: true, assets });
}

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string; assetId: string }> }
) {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;
  const { id, assetId } = await context.params;
  return handleDeleteAsset(Number(id), assetId);
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string; assetId: string }> }
) {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;
  const { id, assetId } = await context.params;
  return handleDeleteAsset(Number(id), assetId);
}
