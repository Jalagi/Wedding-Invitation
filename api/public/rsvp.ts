import { getClientIp, readJsonBody, sendJson, sendSafeError, type ApiRequest, type ApiResponse } from '../_lib/http.js';
import { checkRateLimit } from '../_lib/rateLimit.js';
import { getSupabaseAdmin } from '../_lib/supabaseAdmin.js';
import { validateRsvpPayload } from '../_lib/validation.js';

const INVITATION_SLUG = 'sangita-prathamesh-2027';

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method !== 'POST') {
    sendSafeError(res, 405, 'Method not allowed.');
    return;
  }

  const ip = getClientIp(req);
  const limit = checkRateLimit(`rsvp:${ip}`, 15, 15 * 60 * 1000);
  if (!limit.allowed) {
    res.setHeader('Retry-After', String(limit.retryAfterSec));
    sendSafeError(res, 429, 'Too many RSVP submissions from this network. Please try again later.');
    return;
  }

  try {
    const body = await readJsonBody<Record<string, unknown>>(req, 16 * 1024);
    const check = validateRsvpPayload(body);
    if (!check.valid || !check.data) {
      sendSafeError(res, 400, check.error || 'Invalid RSVP submission.');
      return;
    }

    const supabase = getSupabaseAdmin();
    if (!supabase) {
      sendSafeError(
        res,
        503,
        'RSVP database is not configured yet. Please contact the host family directly.'
      );
      return;
    }

    const submittedAt = new Date().toISOString();
    const { data, error } = await supabase
      .from('wedding_rsvps')
      .insert({
        invitation_slug: INVITATION_SLUG,
        guest_name: check.data.guestName,
        attendees: check.data.attendees,
        status: check.data.status,
        message: check.data.message,
        submitted_at: submittedAt,
      })
      .select('id, submitted_at')
      .single();

    if (error) {
      sendSafeError(res, 500, 'Unable to record RSVP at this time.');
      return;
    }

    sendJson(res, 201, {
      entry: {
        id: String(data.id),
        guestName: check.data.guestName,
        attendees: check.data.attendees,
        status: check.data.status,
        message: check.data.message,
        submittedAt: String(data.submitted_at),
      },
    });
  } catch {
    sendSafeError(res, 400, 'Invalid RSVP request.');
  }
}
