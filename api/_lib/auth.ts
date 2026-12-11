import { createHmac, scryptSync, timingSafeEqual } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { getSupabaseAdmin, getSupabasePublicAuthClient } from './supabaseAdmin.js';

export const ADMIN_COOKIE_NAME = 'royal_admin_session';
const SESSION_TTL_SECONDS = 8 * 60 * 60; // 8 hours

interface SessionTokenPayload {
  email: string;
  exp: number;
}

function getSessionSecret(): string | null {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || secret.length < 24) {
    return null;
  }
  return secret;
}

function parseCookies(req: IncomingMessage): Record<string, string> {
  const header = req.headers.cookie;
  if (!header) return {};
  const result: Record<string, string> = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) result[key] = decodeURIComponent(val);
  }
  return result;
}

export function createSignedSessionToken(email: string): string | null {
  const secret = getSessionSecret();
  if (!secret) return null;

  const payload: SessionTokenPayload = {
    email,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = createHmac('sha256', secret).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySignedSessionToken(token: string): SessionTokenPayload | null {
  const secret = getSessionSecret();
  if (!secret) return null;

  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, providedSig] = parts;

  const expectedSig = createHmac('sha256', secret).update(encoded).digest('base64url');
  const a = Buffer.from(providedSig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionTokenPayload;
    if (!parsed.email || typeof parsed.exp !== 'number') return null;
    if (parsed.exp < Math.floor(Date.now() / 1000)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function setSessionCookie(res: ServerResponse, token: string): void {
  const isProd = process.env.NODE_ENV === 'production' || process.env.VERCEL === '1';
  const parts = [
    `${ADMIN_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'HttpOnly',
    'SameSite=Strict',
    'Path=/',
    `Max-Age=${SESSION_TTL_SECONDS}`,
  ];
  if (isProd) {
    parts.push('Secure');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

export function clearSessionCookie(res: ServerResponse): void {
  const isProd = process.env.NODE_ENV === 'production' || process.env.VERCEL === '1';
  const parts = [
    `${ADMIN_COOKIE_NAME}=`,
    'HttpOnly',
    'SameSite=Strict',
    'Path=/',
    'Max-Age=0',
  ];
  if (isProd) {
    parts.push('Secure');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

function verifyScryptHash(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;

  try {
    const expectedKey = Buffer.from(keyHex, 'hex');
    const derivedKey = scryptSync(password, salt, expectedKey.length);
    return expectedKey.length === derivedKey.length && timingSafeEqual(expectedKey, derivedKey);
  } catch {
    return false;
  }
}

export async function authenticateAdminCredentials(
  email: string,
  password: string
): Promise<{ ok: boolean; email?: string; configured: boolean }> {
  const normalizedEmail = email.trim().toLowerCase();
  const configuredOwnerEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const storedHash = process.env.ADMIN_PASSWORD_HASH;
  const sessionSecret = getSessionSecret();

  if (!sessionSecret) {
    return { ok: false, configured: false };
  }

  // Path 1: Server-side scrypt hash check against ADMIN_EMAIL + ADMIN_PASSWORD_HASH
  if (configuredOwnerEmail && storedHash) {
    const emailMatches =
      normalizedEmail.length === configuredOwnerEmail.length &&
      timingSafeEqual(Buffer.from(normalizedEmail), Buffer.from(configuredOwnerEmail));

    if (emailMatches && verifyScryptHash(password, storedHash)) {
      return { ok: true, email: configuredOwnerEmail, configured: true };
    }
    return { ok: false, configured: true };
  }

  // Path 2: Supabase Auth verification + optional ADMIN_EMAIL owner lock
  const supabaseAuth = getSupabasePublicAuthClient();
  if (supabaseAuth) {
    if (configuredOwnerEmail && normalizedEmail !== configuredOwnerEmail) {
      return { ok: false, configured: true };
    }
    const { data, error } = await supabaseAuth.auth.signInWithPassword({
      email: normalizedEmail,
      password,
    });
    if (!error && data.user?.email) {
      return { ok: true, email: data.user.email.toLowerCase(), configured: true };
    }
    return { ok: false, configured: true };
  }

  return { ok: false, configured: false };
}

export async function requireAdminSession(
  req: IncomingMessage
): Promise<{ authenticated: boolean; email?: string }> {
  const cookies = parseCookies(req);
  const cookieToken = cookies[ADMIN_COOKIE_NAME];
  if (cookieToken) {
    const verified = verifySignedSessionToken(cookieToken);
    if (verified) {
      return { authenticated: true, email: verified.email };
    }
  }

  // Also allow Bearer Supabase JWT verified server-side against ADMIN_EMAIL
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const jwt = authHeader.slice(7).trim();
    const supabaseAdmin = getSupabaseAdmin();
    if (supabaseAdmin && jwt) {
      const { data, error } = await supabaseAdmin.auth.getUser(jwt);
      const configuredOwnerEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
      if (!error && data.user?.email) {
        const userEmail = data.user.email.toLowerCase();
        if (!configuredOwnerEmail || userEmail === configuredOwnerEmail) {
          return { authenticated: true, email: userEmail };
        }
      }
    }
  }

  return { authenticated: false };
}
