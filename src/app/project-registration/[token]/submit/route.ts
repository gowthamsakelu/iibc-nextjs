import { NextRequest } from 'next/server';
import { handlePublicSubmit } from '@/app/register/[token]/submit/route';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  return handlePublicSubmit(req, context);
}
