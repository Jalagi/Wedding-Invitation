import { UPLOADED_CARD_WEDDING_DATA } from '../data/weddingData';
import type { LanguageCode, RsvpEntry, WeddingData } from '../types/wedding';

const LANGUAGE_STORAGE_KEY = 'royal_telugu_wedding_lang_v1';

export interface SaveResult {
  ok: boolean;
  message: string;
}

export interface AdminSessionStatus {
  authenticated: boolean;
  email?: string;
}

export async function loadWeddingData(): Promise<{ data: WeddingData; source: 'api' | 'default' }> {
  try {
    const res = await fetch('/api/public/wedding', {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    if (res.ok) {
      const json = (await res.json()) as { data?: WeddingData | null };
      if (json.data) {
        return { data: json.data, source: 'api' };
      }
    }
  } catch {
    // Graceful fallback to verified bundled wedding data
  }

  return { data: UPLOADED_CARD_WEDDING_DATA, source: 'default' };
}

export async function checkAdminSession(): Promise<AdminSessionStatus> {
  try {
    const res = await fetch('/api/admin/session', {
      method: 'GET',
      credentials: 'same-origin',
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return { authenticated: false };
    const json = (await res.json()) as AdminSessionStatus;
    return { authenticated: Boolean(json.authenticated), email: json.email };
  } catch {
    return { authenticated: false };
  }
}

export async function loginAdmin(
  email: string,
  password: string
): Promise<{ ok: boolean; email?: string; error?: string }> {
  try {
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const json = (await res.json().catch(() => ({}))) as {
      authenticated?: boolean;
      email?: string;
      error?: string;
    };

    if (!res.ok || !json.authenticated) {
      return {
        ok: false,
        error: json.error || 'Authentication failed. Please check your credentials.',
      };
    }

    return { ok: true, email: json.email };
  } catch {
    return {
      ok: false,
      error: 'Server authentication service is unreachable. Deploy on Vercel or run vercel dev with server environment variables.',
    };
  }
}

export async function logoutAdmin(): Promise<void> {
  try {
    await fetch('/api/admin/logout', {
      method: 'POST',
      credentials: 'same-origin',
    });
  } catch {
    // ignore
  }
}

export async function saveWeddingData(data: WeddingData): Promise<SaveResult> {
  try {
    const res = await fetch('/api/admin/wedding', {
      method: 'PUT',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ payload: data }),
    });
    const json = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };

    if (!res.ok || !json.ok) {
      return {
        ok: false,
        message: json.error || 'Unable to save wedding changes. Please sign in and try again.',
      };
    }

    return {
      ok: true,
      message: 'Saved securely to the server database. All guests will see these updates.',
    };
  } catch {
    return {
      ok: false,
      message: 'Unable to reach the admin save endpoint.',
    };
  }
}

export async function uploadProtectedWeddingCard(
  file: File,
  detectedMime: 'image/jpeg' | 'image/png' | 'application/pdf'
): Promise<{ ok: boolean; storedRemotely: boolean; message: string }> {
  try {
    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    let binary = '';
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
    }
    const contentBase64 = btoa(binary);

    const res = await fetch('/api/admin/upload-card', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mimeType: detectedMime, contentBase64 }),
    });

    const json = (await res.json().catch(() => ({}))) as {
      validated?: boolean;
      storedRemotely?: boolean;
      error?: string;
      message?: string;
    };

    if (!res.ok) {
      return {
        ok: false,
        storedRemotely: false,
        message: json.error || 'Card upload validation failed on server.',
      };
    }

    return {
      ok: true,
      storedRemotely: Boolean(json.storedRemotely),
      message: json.storedRemotely
        ? 'Card verified and stored in private owner storage.'
        : json.message || 'Card verified securely.',
    };
  } catch {
    return {
      ok: false,
      storedRemotely: false,
      message: 'Unable to reach private card upload endpoint.',
    };
  }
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

export async function loadRsvps(): Promise<{ rsvps: RsvpEntry[]; error?: string }> {
  try {
    const res = await fetch('/api/admin/rsvps', {
      method: 'GET',
      credentials: 'same-origin',
      headers: { Accept: 'application/json' },
    });
    const json = (await res.json().catch(() => ({}))) as {
      rsvps?: RsvpEntry[];
      error?: string;
    };

    if (!res.ok) {
      return {
        rsvps: [],
        error: json.error || 'Unable to load guest attendance records.',
      };
    }

    return { rsvps: Array.isArray(json.rsvps) ? json.rsvps : [] };
  } catch {
    return {
      rsvps: [],
      error: 'Attendance service is unavailable in offline static preview mode.',
    };
  }
}

export async function submitRsvp(
  entry: Omit<RsvpEntry, 'id' | 'submittedAt'>
): Promise<{ ok: boolean; entry?: RsvpEntry; error?: string }> {
  try {
    const res = await fetch('/api/public/rsvp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(entry),
    });
    const json = (await res.json().catch(() => ({}))) as {
      entry?: RsvpEntry;
      error?: string;
    };

    if (!res.ok || !json.entry) {
      return {
        ok: false,
        error: json.error || 'Unable to submit RSVP right now. Please try again later.',
      };
    }

    return { ok: true, entry: json.entry };
  } catch {
    return {
      ok: false,
      error: 'Unable to connect to the RSVP server. Please try again shortly.',
    };
  }
}
