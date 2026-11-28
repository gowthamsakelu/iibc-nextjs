import { NextRequest, NextResponse } from 'next/server';
import { submitPublicRegistration } from '@/lib/services/registration';

export async function handlePublicSubmit(
  req: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;
  const ct = (req.headers.get('content-type') || '').toLowerCase();
  const fields: Record<string, unknown> = {};
  let pitchDeck: File | null = null;
  let proposalFile: File | null = null;

  if (ct.includes('application/json')) {
    const json = await req.json().catch(() => ({}));
    Object.assign(fields, json);
  } else {
    const form = await req.formData().catch(() => null);
    if (form) {
      for (const [k, v] of form.entries()) {
        if (k === 'pitch_deck' && v instanceof File) pitchDeck = v;
        else if (k === 'proposal_file' && v instanceof File) proposalFile = v;
        else if (typeof v === 'string') fields[k] = v;
      }
    }
  }

  const ip = req.headers.get('x-forwarded-for') || '';
  const res = await submitPublicRegistration(
    token,
    fields,
    { pitch_deck: pitchDeck, proposal_file: proposalFile },
    ip
  );

  if (!res.ok) {
    return NextResponse.json(
      { success: false, error: res.error, ...(res.status ? { status: res.status } : {}) },
      { status: 422 }
    );
  }

  return NextResponse.json({ success: true, ...res }, { status: 201 });
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  return handlePublicSubmit(req, context);
}
