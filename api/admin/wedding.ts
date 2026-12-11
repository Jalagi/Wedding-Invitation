import { requireAdminSession } from '../_lib/auth.js';
import { readJsonBody, sendJson, sendSafeError, type ApiRequest, type ApiResponse } from '../_lib/http.js';
import { getSupabaseAdmin } from '../_lib/supabaseAdmin.js';
import { sanitizeWeddingPayload } from '../_lib/validation.js';

const INVITATION_SLUG = 'sangita-prathamesh-2027';

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  const session = await requireAdminSession(req);
  if (!session.authenticated) {
    sendSafeError(res, 401, 'Unauthorized. Owner sign-in required.');
    return;
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    sendSafeError(
      res,
      503,
      'Central storage is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY on the server.'
    );
    return;
  }

  if (req.method === 'GET') {
    try {
      const { data, error } = await supabase
        .from('wedding_invitations')
        .select('payload, updated_at')
        .eq('slug', INVITATION_SLUG)
        .maybeSingle();

      if (error) {
        sendSafeError(res, 500, 'Unable to load wedding configuration.');
        return;
      }

      sendJson(res, 200, { data: data?.payload ?? null });
    } catch {
      sendSafeError(res, 500, 'Unable to load wedding configuration.');
    }
    return;
  }

  if (req.method === 'PUT') {
    try {
      const body = await readJsonBody<{ payload?: unknown }>(req, 256 * 1024);
      const check = sanitizeWeddingPayload(body.payload ?? body);
      if (!check.valid || !check.sanitized) {
        sendSafeError(res, 400, check.error || 'Invalid wedding details.');
        return;
      }

      const updatedAt = new Date().toISOString();
      const payloadWithTimestamp = {
        ...check.sanitized,
        updatedAt,
      };

      const { error } = await supabase.from('wedding_invitations').upsert(
        {
          slug: INVITATION_SLUG,
          payload: payloadWithTimestamp,
          updated_at: updatedAt,
        },
        { onConflict: 'slug' }
      );

      if (error) {
        sendSafeError(res, 500, 'Unable to save wedding changes.');
        return;
      }

      sendJson(res, 200, { ok: true, payload: payloadWithTimestamp });
    } catch {
      sendSafeError(res, 400, 'Unable to process wedding update request.');
    }
    return;
  }

  sendSafeError(res, 405, 'Method not allowed.');
}
