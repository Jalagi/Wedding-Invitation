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

export const MAX_CARD_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

const ALLOWED_EXTENSIONS = new Set(['jpg', 'jpeg', 'png', 'pdf']);
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'application/pdf']);

export function sanitizeText(value: unknown, maxLength = 500): string {
  if (typeof value !== 'string') return '';
  return stripControlChars(value)
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLength);
}

export function isSafeHttpUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:') return true;
    if (
      parsed.protocol === 'http:' &&
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')
    ) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function maskPhoneNumber(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 6) return '••••••';
  return `${digits.slice(0, 4)}••••${digits.slice(-2)}`;
}

export function redactPhoneNumbersFromText(text: string): string {
  return text.replace(/\b(\d{4})\d{4}(\d{2})\b/g, '$1••••$2');
}

export interface FileValidationResult {
  valid: boolean;
  detectedMime?: 'image/jpeg' | 'image/png' | 'application/pdf';
  error?: string;
}

export async function validateUploadedCardFile(file: File): Promise<FileValidationResult> {
  if (!file || file.size === 0) {
    return { valid: false, error: 'Selected file is empty.' };
  }

  if (file.size > MAX_CARD_FILE_BYTES) {
    return { valid: false, error: 'File exceeds the 10 MB maximum allowed size.' };
  }

  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    return {
      valid: false,
      error: 'Unsupported file extension. Only JPG, JPEG, PNG, and PDF files are permitted.',
    };
  }

  if (file.type && !ALLOWED_MIME_TYPES.has(file.type.toLowerCase())) {
    return {
      valid: false,
      error: 'Unsupported file type. SVG, HTML, and executable files are blocked.',
    };
  }

  const headerSlice = await file.slice(0, 8).arrayBuffer();
  const bytes = new Uint8Array(headerSlice);
  if (bytes.length < 5) {
    return { valid: false, error: 'File is too small to be a valid image or PDF.' };
  }

  const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const isPng =
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a;
  const isPdf =
    bytes[0] === 0x25 && // %
    bytes[1] === 0x50 && // P
    bytes[2] === 0x44 && // D
    bytes[3] === 0x46 && // F
    bytes[4] === 0x2d; // -

  if (ext === 'pdf') {
    if (!isPdf) {
      return { valid: false, error: 'Invalid PDF signature. File header does not match %PDF-.' };
    }
    return { valid: true, detectedMime: 'application/pdf' };
  }

  if (ext === 'png') {
    if (!isPng) {
      return { valid: false, error: 'Invalid PNG signature. File header does not match PNG.' };
    }
    return { valid: true, detectedMime: 'image/png' };
  }

  if (!isJpeg) {
    return { valid: false, error: 'Invalid JPEG signature. File header does not match JPEG.' };
  }
  return { valid: true, detectedMime: 'image/jpeg' };
}
