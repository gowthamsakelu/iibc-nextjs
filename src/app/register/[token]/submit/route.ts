import { NextRequest, NextResponse } from 'next/server';
import { submitPublicRegistration } from '@/lib/services/registration';

export const maxDuration = 60;

export async function handlePublicSubmit(
  req: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await context.params;
    const ct = (req.headers.get('content-type') || '').toLowerCase();
    const fields: Record<string, unknown> = {};
    let pitchDeck: File | null = null;
    let proposalFile: File | null = null;

    if (ct.includes('application/json')) {
      const json = await req.json().catch(() => ({}));
      Object.assign(fields, json);
    } else {
      let form: FormData | null = null;
      try {
        form = await req.formData();
      } catch (parseErr) {
        console.error('Public registration formData parse error:', parseErr);
        return NextResponse.json(
          {
            success: false,
            error:
              'Upload request could not be read. Please keep total photo/file size within limits and try again.',
          },
          { status: 400 }
        );
      }
      if (form) {
        for (const [k, v] of form.entries()) {
          if (k === 'pitch_deck' && v instanceof File) pitchDeck = v;
          else if (k === 'proposal_file' && v instanceof File) proposalFile = v;
          else if (typeof v === 'string') fields[k] = v;
        }
      }
    }

    const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim().slice(0, 50);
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
  } catch (err: unknown) {
    console.error('Public registration submit error:', err);
    const msg =
      err instanceof Error && err.message
        ? err.message
        : 'Server error while saving registration.';
    return NextResponse.json(
      { success: false, error: msg },
      { status: 500 }
    );
  }
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  return handlePublicSubmit(req, context);
}
