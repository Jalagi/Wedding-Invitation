import { clearSessionCookie } from '../_lib/auth.js';
import { sendJson, sendSafeError, type ApiRequest, type ApiResponse } from '../_lib/http.js';

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method !== 'POST') {
    sendSafeError(res, 405, 'Method not allowed.');
    return;
  }

  clearSessionCookie(res);
  sendJson(res, 200, { authenticated: false });
}
