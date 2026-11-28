import { NextRequest } from 'next/server';
import { DELETE as delHandler } from './delete/route';

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string; assetId: string }> }
) {
  return delHandler(req, context);
}
