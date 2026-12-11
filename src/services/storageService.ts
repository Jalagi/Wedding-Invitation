import { SAMPLE_WEDDING_DATA, UPLOADED_CARD_WEDDING_DATA } from '../data/weddingData';
import type { LanguageCode, RsvpEntry, WeddingData } from '../types/wedding';
import { getSupabaseClient, isSupabaseConfigured } from './supabaseClient';

const WEDDING_STORAGE_KEY = 'royal_telugu_wedding_data_v2';
const LANGUAGE_STORAGE_KEY = 'royal_telugu_wedding_lang_v1';
const RSVP_STORAGE_KEY = 'royal_telugu_wedding_rsvps_v1';
const INVITATION_SLUG = 'sangita-prathamesh-2027';

export interface SaveResult {
  mode: 'supabase' | 'local';
  message: string;
}

export async function loadWeddingData(): Promise<{ data: WeddingData; source: 'supabase' | 'local' | 'default' }> {
  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('wedding_invitations')
        .select('payload')
        .eq('slug', INVITATION_SLUG)
        .maybeSingle();

      if (!error && data?.payload) {
        return { data: data.payload as WeddingData, source: 'supabase' };
      }
    } catch {
      // Fall back to localStorage / bundled data gracefully
    }
  }

  try {
    const raw = localStorage.getItem(WEDDING_STORAGE_KEY);
    if (raw) {
      return { data: JSON.parse(raw) as WeddingData, source: 'local' };
    }
  } catch {
    // ignore storage errors
  }

  return { data: UPLOADED_CARD_WEDDING_DATA, source: 'default' };
}

export async function saveWeddingData(data: WeddingData): Promise<SaveResult> {
  const payload: WeddingData = {
    ...data,
    updatedAt: new Date().toISOString(),
  };

  try {
    localStorage.setItem(WEDDING_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // ignore quota errors
  }

  const supabase = getSupabaseClient();
  if (supabase && isSupabaseConfigured) {
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      if (sessionData.session) {
        const { error } = await supabase
          .from('wedding_invitations')
          .upsert(
            {
              slug: INVITATION_SLUG,
              payload,
              updated_at: payload.updatedAt,
            },
            { onConflict: 'slug' }
          );

        if (!error) {
          return {
            mode: 'supabase',
            message: 'Saved centrally to Supabase and cached locally. All guests will see these updates.',
          };
        }
      }
    } catch {
      // fall through to local save notice
    }
  }

  return {
    mode: 'local',
    message: isSupabaseConfigured
      ? 'Saved in browser localStorage. Sign in via Supabase Auth to publish centrally.'
      : 'Saved in browser localStorage (prototype mode). Connect Supabase in .env for shared multi-device updates.',
  };
}

export async function resetWeddingData(preset: 'card' | 'sample'): Promise<WeddingData> {
  const fresh = preset === 'sample' ? SAMPLE_WEDDING_DATA : UPLOADED_CARD_WEDDING_DATA;
  await saveWeddingData(fresh);
  return fresh;
}

export function loadSavedLanguage(): LanguageCode {
  try {
    const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (saved === 'en' || saved === 'mr' || saved === 'te') {
      return saved;
    }
  } catch {
    // ignore
  }
  return 'en';
}

export function saveLanguage(lang: LanguageCode): void {
  try {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
  } catch {
    // ignore
  }
}

export async function loadRsvps(): Promise<RsvpEntry[]> {
  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('wedding_rsvps')
        .select('*')
        .eq('invitation_slug', INVITATION_SLUG)
        .order('submitted_at', { ascending: false });

      if (!error && Array.isArray(data)) {
        return data.map((row) => ({
          id: String(row.id),
          guestName: String(row.guest_name),
          attendees: Number(row.attendees),
          status: row.status === 'not_attending' ? 'not_attending' : 'attending',
          message: row.message ? String(row.message) : '',
          submittedAt: String(row.submitted_at),
        }));
      }
    } catch {
      // fallback to local
    }
  }

  try {
    const raw = localStorage.getItem(RSVP_STORAGE_KEY);
    if (raw) return JSON.parse(raw) as RsvpEntry[];
  } catch {
    // ignore
  }
  return [];
}

export async function submitRsvp(entry: Omit<RsvpEntry, 'id' | 'submittedAt'>): Promise<RsvpEntry> {
  const fullEntry: RsvpEntry = {
    ...entry,
    id: `rsvp-${Date.now()}`,
    submittedAt: new Date().toISOString(),
  };

  try {
    const existingRaw = localStorage.getItem(RSVP_STORAGE_KEY);
    const existing = existingRaw ? (JSON.parse(existingRaw) as RsvpEntry[]) : [];
    localStorage.setItem(RSVP_STORAGE_KEY, JSON.stringify([fullEntry, ...existing]));
  } catch {
    // ignore
  }

  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      await supabase.from('wedding_rsvps').insert({
        invitation_slug: INVITATION_SLUG,
        guest_name: fullEntry.guestName,
        attendees: fullEntry.attendees,
        status: fullEntry.status,
        message: fullEntry.message ?? '',
        submitted_at: fullEntry.submittedAt,
      });
    } catch {
      // local copy already saved
    }
  }

  return fullEntry;
}
