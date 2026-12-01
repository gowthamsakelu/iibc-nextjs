import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';

const MAX_BYTES = 25 * 1024 * 1024;
const ALLOWED_EXTS = new Set(['webm', 'wav', 'mp3', 'ogg', 'm4a', 'flac']);

export async function POST(req: NextRequest) {
  const auth = await requireAuth();
  if ('response' in auth) return auth.response;

  const formData = await req.formData().catch(() => null);
  if (!formData) {
    return NextResponse.json({ success: false, error: 'Invalid form data' }, { status: 400 });
  }

  const file = formData.get('audio');
  if (!file || !(file instanceof File) || file.size === 0) {
    return NextResponse.json({ success: false, error: 'Audio file is required' }, { status: 400 });
  }

  if (file.size > MAX_BYTES) {
    return NextResponse.json({ success: false, error: 'Audio file exceeds 25 MB limit' }, { status: 413 });
  }

  const ext = (file.name.split('.').pop() || '').toLowerCase();
  const mime = (file.type || '').toLowerCase();
  if (!ALLOWED_EXTS.has(ext) && !mime.startsWith('audio/') && !mime.startsWith('video/webm')) {
    return NextResponse.json({ success: false, error: 'Unsupported audio format' }, { status: 415 });
  }

  const language = String(formData.get('language') || '').trim();
  const rawPrompt = String(formData.get('prompt') || '').trim();
  const prompt =
    rawPrompt ||
    'Atharva University Mumbai, IIBC startup incubation evaluation, prototype, MVP, pitch deck, seed grant, faculty mentor remarks.';
  const task = String(formData.get('task') || 'transcribe').trim();

  const pref = (process.env.STT_PROVIDER || 'auto').toLowerCase();
  const sttKey = process.env.STT_API_KEY || '';
  const groqKey = process.env.GROQ_API_KEY || '';
  const openaiKey = process.env.OPENAI_API_KEY || '';
  const serviceUrl = process.env.TRANSCRIPTION_SERVICE_URL || '';

  const startTime = Date.now();

  const useGroq =
    (pref === 'groq' && Boolean(sttKey || groqKey)) ||
    (pref === 'auto' && Boolean(sttKey || groqKey));
  const useOpenAi =
    !useGroq &&
    ((pref === 'openai' && Boolean(sttKey || openaiKey)) ||
      (pref === 'auto' && Boolean(openaiKey)));

  if (useGroq || useOpenAi) {
    const isGroq = useGroq;
    const endpoint = isGroq
      ? 'https://api.groq.com/openai/v1/audio/transcriptions'
      : 'https://api.openai.com/v1/audio/transcriptions';
    const apiKey = isGroq ? sttKey || groqKey : sttKey || openaiKey;
    const model = process.env.STT_MODEL || (isGroq ? 'whisper-large-v3-turbo' : 'whisper-1');

    const upstreamForm = new FormData();
    upstreamForm.append('file', file, file.name || 'recording.webm');
    upstreamForm.append('model', model);
    upstreamForm.append('response_format', 'verbose_json');
    upstreamForm.append('temperature', '0');
    if (language && language !== 'auto') upstreamForm.append('language', language);
    if (prompt) upstreamForm.append('prompt', prompt);

    try {
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}` },
        body: upstreamForm,
      });

      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        return NextResponse.json(
          {
            success: false,
            fallback_recommended: true,
            error: data?.error?.message || `STT upstream error (${resp.status})`,
            text: '',
          },
          { status: resp.status }
        );
      }

      let cleanText = String(data.text || '').trim();
      const hallucinations = new Set([
        'thank you.',
        'thank you',
        'thanks for watching.',
        'thanks for watching!',
        'bye.',
        'you',
        '.',
      ]);
      if (hallucinations.has(cleanText.toLowerCase())) {
        cleanText = '';
      }

      return NextResponse.json({
        success: true,
        text: cleanText,
        detected_language: data.language || language || 'en',
        language_probability: 1,
        duration: Number(data.duration || 0),
        inference_time: (Date.now() - startTime) / 1000,
        authenticated_user: auth.user.name,
      });
    } catch {
      return NextResponse.json(
        { success: false, fallback_recommended: true, error: 'Failed to connect to STT provider', text: '' },
        { status: 503 }
      );
    }
  }

  if (serviceUrl) {
    const upstreamForm = new FormData();
    upstreamForm.append('audio', file, file.name || 'recording.webm');
    if (language && language !== 'auto') upstreamForm.append('language', language);
    if (task) upstreamForm.append('task', task);
    if (prompt) upstreamForm.append('prompt', prompt);

    try {
      const resp = await fetch(`${serviceUrl.replace(/\/$/, '')}/transcribe`, {
        method: 'POST',
        headers: process.env.TRANSCRIPTION_SERVICE_KEY
          ? { 'X-Service-Key': process.env.TRANSCRIPTION_SERVICE_KEY }
          : {},
        body: upstreamForm,
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        return NextResponse.json(
          { success: false, fallback_recommended: true, error: data?.error || 'Microservice error', text: '' },
          { status: resp.status }
        );
      }
      return NextResponse.json({
        success: true,
        text: String(data.text || '').trim(),
        detected_language: data.detected_language || language || 'en',
        language_probability: Number(data.language_probability || 1),
        duration: Number(data.duration || 0),
        inference_time: (Date.now() - startTime) / 1000,
        authenticated_user: auth.user.name,
      });
    } catch {
      return NextResponse.json(
        { success: false, fallback_recommended: true, error: 'Microservice unreachable', text: '' },
        { status: 503 }
      );
    }
  }

  return NextResponse.json(
    { success: false, fallback_recommended: true, error: 'STT provider not configured', text: '' },
    { status: 503 }
  );
}
