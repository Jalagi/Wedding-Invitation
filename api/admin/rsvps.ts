import { requireAdminSession } from '../_lib/auth.js';
import { sendJson, sendSafeError, type ApiRequest, type ApiResponse } from '../_lib/http.js';
import { getSupabaseAdmin } from '../_lib/supabaseAdmin.js';

const INVITATION_SLUG = 'sangita-prathamesh-2027';

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method !== 'GET') {
    sendSafeError(res, 405, 'Method not allowed.');
    return;
  }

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

  try {
    const { data, error } = await supabase
      .from('wedding_rsvps')
      .select('id, guest_name, attendees, status, message, submitted_at')
      .eq('invitation_slug', INVITATION_SLUG)
      .order('submitted_at', { ascending: false })
      .limit(500);

    if (error) {
      sendSafeError(res, 500, 'Unable to retrieve RSVPs.');
      return;
    }

    const rsvps = (data || []).map((row) => ({
      id: String(row.id),
      guestName: String(row.guest_name),
      attendees: Number(row.attendees),
      status: row.status === 'not_attending' ? 'not_attending' : 'attending',
      message: row.message ? String(row.message) : '',
      submittedAt: String(row.submitted_at),
    }));

    sendJson(res, 200, { rsvps });
  } catch {
    sendSafeError(res, 500, 'Unable to retrieve RSVPs.');
  }
}
