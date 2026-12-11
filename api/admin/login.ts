import {
  authenticateAdminCredentials,
  createSignedSessionToken,
  setSessionCookie,
} from '../_lib/auth.js';
import { getClientIp, readJsonBody, sendJson, sendSafeError, type ApiRequest, type ApiResponse } from '../_lib/http.js';
import { checkRateLimit } from '../_lib/rateLimit.js';

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method !== 'POST') {
    sendSafeError(res, 405, 'Method not allowed.');
    return;
  }

  const ip = getClientIp(req);
  const limit = checkRateLimit(`admin-login:${ip}`, 10, 15 * 60 * 1000);
  if (!limit.allowed) {
    res.setHeader('Retry-After', String(limit.retryAfterSec));
    sendSafeError(res, 429, 'Too many login attempts. Please wait before trying again.');
    return;
  }

  try {
    const body = await readJsonBody<{ email?: unknown; password?: unknown }>(req, 16 * 1024);
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!email || !password) {
      sendSafeError(res, 400, 'Email and password are required.');
      return;
    }

    const auth = await authenticateAdminCredentials(email, password);
    if (!auth.configured) {
      sendSafeError(
        res,
        503,
        'Server authentication is not configured yet. Set ADMIN_EMAIL, ADMIN_PASSWORD_HASH, and ADMIN_SESSION_SECRET in environment variables.'
      );
      return;
    }

    if (!auth.ok || !auth.email) {
      sendSafeError(res, 401, 'Invalid credentials.');
      return;
    }

    const token = createSignedSessionToken(auth.email);
    if (!token) {
      sendSafeError(res, 503, 'Session signing secret is not configured.');
      return;
    }

    setSessionCookie(res, token);
    sendJson(res, 200, { authenticated: true, email: auth.email });
  } catch {
    sendSafeError(res, 400, 'Invalid request payload.');
  }
}
