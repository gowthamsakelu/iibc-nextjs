import { NextRequest } from 'next/server';

export async function parseRequestBody(req: NextRequest): Promise<Record<string, unknown>> {
  const ct = (req.headers.get('content-type') || '').toLowerCase();
  if (ct.includes('application/json')) {
    try {
      const json = await req.json();
      return (json && typeof json === 'object' ? json : {}) as Record<string, unknown>;
    } catch {
      return {};
    }
  }
  if (ct.includes('multipart/form-data') || ct.includes('application/x-www-form-urlencoded')) {
    try {
      const formData = await req.formData();
      const obj: Record<string, unknown> = {};
      for (const [key, value] of formData.entries()) {
        if (typeof value === 'string') {
          obj[key] = value;
        }
      }
      return obj;
    } catch {
      return {};
    }
  }
  try {
    const text = await req.text();
    if (!text) return {};
    return JSON.parse(text) as Record<string, unknown>;
  } catch {
    return {};
  }
}

export function getSafeRedirect(target: unknown, fallback = '/projects'): string {
  if (typeof target !== 'string') return fallback;
  const trimmed = target.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) return fallback;
  return trimmed;
}

export function getRequestOrigin(req: NextRequest): string {
  const fwdHost = (req.headers.get('x-forwarded-host') || '').split(',')[0].trim();
  const host = fwdHost || (req.headers.get('host') || '').trim();
  const fwdProto = (req.headers.get('x-forwarded-proto') || '').split(',')[0].trim();
  if (host) {
    const proto = fwdProto || (host.includes('localhost') || host.startsWith('127.') ? 'http' : 'https');
    return `${proto}://${host}`;
  }
  return req.nextUrl.origin;
}
