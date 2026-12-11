import { sendJson, sendSafeError, type ApiRequest, type ApiResponse } from '../_lib/http.js';
import { getSupabaseAdmin } from '../_lib/supabaseAdmin.js';

const INVITATION_SLUG = 'sangita-prathamesh-2027';

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method !== 'GET') {
    sendSafeError(res, 405, 'Method not allowed.');
    return;
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    sendJson(res, 200, { data: null });
    return;
  }

  try {
    const { data, error } = await supabase
      .from('wedding_invitations')
      .select('payload')
      .eq('slug', INVITATION_SLUG)
      .maybeSingle();

    if (error || !data?.payload) {
      sendJson(res, 200, { data: null });
      return;
    }

    sendJson(res, 200, { data: data.payload });
  } catch {
    sendJson(res, 200, { data: null });
  }
}
