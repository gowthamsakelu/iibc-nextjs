import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';

function resolveProvider() {
  const pref = (process.env.STT_PROVIDER || 'auto').toLowerCase();
  const sttKey = process.env.STT_API_KEY || '';
  const groqKey = process.env.GROQ_API_KEY || '';
  const openaiKey = process.env.OPENAI_API_KEY || '';
  const serviceUrl = process.env.TRANSCRIPTION_SERVICE_URL || '';

  if (pref === 'groq' || (pref === 'auto' && (groqKey || sttKey))) {
    const key = sttKey || groqKey;
    if (key) {
      return { provider: 'groq', key, model: process.env.STT_MODEL || 'whisper-large-v3-turbo' };
    }
  }
  if (pref === 'openai' || (pref === 'auto' && openaiKey)) {
    const key = sttKey || openaiKey;
    if (key) {
      return { provider: 'openai', key, model: process.env.STT_MODEL || 'whisper-1' };
    }
  }
  if (serviceUrl) {
    return { provider: 'microservice', url: serviceUrl, key: process.env.TRANSCRIPTION_SERVICE_KEY || '' };
  }
  return { provider: 'none' };
}

export async function GET() {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;

  const cfg = resolveProvider();
  if (cfg.provider === 'groq' || cfg.provider === 'openai') {
    return NextResponse.json({
      success: true,
      status: 'connected',
      provider: cfg.provider,
      model: cfg.model,
    });
  }

  if (cfg.provider === 'microservice' && cfg.url) {
    try {
      const r = await fetch(`${cfg.url.replace(/\/$/, '')}/health`, {
        headers: cfg.key ? { 'X-Service-Key': cfg.key } : {},
      });
      if (!r.ok) {
        return NextResponse.json(
          { success: false, status: 'service_unavailable', error: `Microservice returned ${r.status}` },
          { status: 503 }
        );
      }
      const data = await r.json().catch(() => ({}));
      return NextResponse.json({ success: true, status: 'connected', microservice: data });
    } catch {
      return NextResponse.json(
        { success: false, status: 'service_unavailable', error: 'Unable to reach transcription microservice' },
        { status: 503 }
      );
    }
  }

  return NextResponse.json(
    {
      success: false,
      status: 'not_configured',
      error: 'No STT provider configured (set GROQ_API_KEY, OPENAI_API_KEY, or TRANSCRIPTION_SERVICE_URL).',
    },
    { status: 503 }
  );
}
