function stripControlChars(input: string): string {
  let out = '';
  for (let i = 0; i < input.length; i += 1) {
    const code = input.charCodeAt(i);
    if ((code >= 32 && code !== 127) || code === 9 || code === 10 || code === 13) {
      out += input[i];
    }
  }
  return out;
}

export function sanitizePlainText(input: unknown, maxLength = 500): string {
  if (typeof input !== 'string') return '';
  return stripControlChars(input)
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLength);
}

export function isSafeHttpUrl(value: unknown): boolean {
  if (typeof value !== 'string' || !value.trim()) return false;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function validateRsvpPayload(body: Record<string, unknown>): {
  valid: boolean;
  error?: string;
  data?: {
    guestName: string;
    attendees: number;
    status: 'attending' | 'not_attending';
    message: string;
  };
} {
  const guestName = sanitizePlainText(body.guestName, 100);
  if (guestName.length < 2) {
    return { valid: false, error: 'Please enter a valid guest name (at least 2 characters).' };
  }

  const attendeesRaw = Number(body.attendees);
  if (!Number.isInteger(attendeesRaw) || attendeesRaw < 1 || attendeesRaw > 20) {
    return { valid: false, error: 'Number of attendees must be between 1 and 20.' };
  }

  const status = body.status === 'not_attending' ? 'not_attending' : body.status === 'attending' ? 'attending' : null;
  if (!status) {
    return { valid: false, error: 'Invalid attendance status.' };
  }

  const message = sanitizePlainText(body.message ?? '', 500);

  return {
    valid: true,
    data: {
      guestName,
      attendees: attendeesRaw,
      status,
      message,
    },
  };
}

export function sanitizeWeddingPayload(payload: unknown): {
  valid: boolean;
  error?: string;
  sanitized?: Record<string, unknown>;
} {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { valid: false, error: 'Invalid wedding payload.' };
  }

  const serialized = JSON.stringify(payload);
  if (serialized.length > 200_000) {
    return { valid: false, error: 'Wedding configuration exceeds maximum allowed size.' };
  }

  const record = payload as Record<string, unknown>;
  if (record.publicUrlOverride && !isSafeHttpUrl(record.publicUrlOverride)) {
    return { valid: false, error: 'Public Share URL must be a valid http(s) URL.' };
  }

  const deepClean = (value: unknown, keyName?: string): unknown => {
    if (typeof value === 'string') {
      const limit = keyName === 'originalMarathiCardText' ? 12000 : 2000;
      return stripControlChars(value).replace(/[<>]/g, '').slice(0, limit);
    }
    if (Array.isArray(value)) {
      return value.slice(0, 100).map((item) => deepClean(item));
    }
    if (value && typeof value === 'object') {
      const out: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
        if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
        out[k] = deepClean(v, k);
      }
      return out;
    }
    return value;
  };

  return {
    valid: true,
    sanitized: deepClean(record) as Record<string, unknown>,
  };
}

export const ALLOWED_CARD_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'application/pdf',
]);

export function verifyMagicBytes(
  buffer: Buffer,
  declaredMime: string
): boolean {
  if (buffer.length < 8) return false;

  // JPEG: FF D8 FF
  const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  const isPng =
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a;
  // PDF: %PDF-
  const isPdf = buffer.subarray(0, 5).toString('ascii') === '%PDF-';

  if (declaredMime === 'image/jpeg') return isJpeg;
  if (declaredMime === 'image/png') return isPng;
  if (declaredMime === 'application/pdf') return isPdf;
  return false;
}
