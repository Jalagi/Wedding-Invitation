import { requireAdminSession } from '../_lib/auth.js';
import { sendJson, sendSafeError, type ApiRequest, type ApiResponse } from '../_lib/http.js';

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method !== 'GET') {
    sendSafeError(res, 405, 'Method not allowed.');
    return;
  }

  const session = await requireAdminSession(req);
  if (!session.authenticated) {
    sendJson(res, 200, { authenticated: false });
    return;
  }

  sendJson(res, 200, { authenticated: true, email: session.email });
}
