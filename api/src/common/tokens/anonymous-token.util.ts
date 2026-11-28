import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import type { User } from '@supabase/supabase-js';

export const ANON_COOKIE_NAME = 'zentask_token';
const ANON_TOKEN_TTL_SECONDS = 60 * 60 * 24 * 365; // 1 year device-local token

export interface AnonymousJwtPayload {
  sub: string;
  role: 'anonymous';
  is_anonymous: true;
  can_sync: false;
  iat: number;
  exp: number;
}

const base64UrlEncode = (input: string): string =>
  Buffer.from(input, 'utf8').toString('base64url');

const base64UrlDecode = (input: string): string =>
  Buffer.from(input, 'base64url').toString('utf8');

const signSegment = (data: string, secret: string): string =>
  createHmac('sha256', secret).update(data).digest('base64url');

export const issueAnonymousToken = (secret: string, existingUserId?: string) => {
  const nowSec = Math.floor(Date.now() / 1000);
  const expSec = nowSec + ANON_TOKEN_TTL_SECONDS;
  const userId = existingUserId ?? randomUUID();

  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payloadObj: AnonymousJwtPayload = {
    sub: userId,
    role: 'anonymous',
    is_anonymous: true,
    can_sync: false,
    iat: nowSec,
    exp: expSec,
  };
  const payload = base64UrlEncode(JSON.stringify(payloadObj));
  const signature = signSegment(`${header}.${payload}`, secret);

  return {
    token: `${header}.${payload}.${signature}`,
    userId,
    expiresAt: expSec,
    expiresIn: ANON_TOKEN_TTL_SECONDS,
  };
};

export const verifyAnonymousToken = (
  token: string,
  secret: string,
): AnonymousJwtPayload | null => {
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  const [header, payload, signature] = parts;
  const expectedSig = signSegment(`${header}.${payload}`, secret);

  const sigBuf = Buffer.from(signature);
  const expectedBuf = Buffer.from(expectedSig);
  if (
    sigBuf.length !== expectedBuf.length ||
    !timingSafeEqual(sigBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      base64UrlDecode(payload),
    ) as Partial<AnonymousJwtPayload>;
    const nowSec = Math.floor(Date.now() / 1000);
    if (
      parsed.role !== 'anonymous' ||
      parsed.is_anonymous !== true ||
      typeof parsed.sub !== 'string' ||
      typeof parsed.exp !== 'number' ||
      parsed.exp <= nowSec
    ) {
      return null;
    }
    return parsed as AnonymousJwtPayload;
  } catch {
    return null;
  }
};

export const buildAnonymousSupabaseUser = (
  payload: AnonymousJwtPayload,
): User => {
  const createdIso = new Date(payload.iat * 1000).toISOString();
  return {
    id: payload.sub,
    app_metadata: { provider: 'anonymous', providers: ['anonymous'] },
    user_metadata: {
      full_name: 'Guest',
      is_anonymous: true,
      can_sync: false,
    },
    aud: 'authenticated',
    role: 'anonymous',
    is_anonymous: true,
    created_at: createdIso,
  };
};

export const extractCookieValue = (
  cookieHeader: string | undefined,
  cookieName: string,
): string | null => {
  if (!cookieHeader) return null;
  const pairs = cookieHeader.split(';');
  for (const pair of pairs) {
    const eqIdx = pair.indexOf('=');
    if (eqIdx === -1) continue;
    const key = pair.slice(0, eqIdx).trim();
    if (key === cookieName) {
      return decodeURIComponent(pair.slice(eqIdx + 1).trim());
    }
  }
  return null;
};
