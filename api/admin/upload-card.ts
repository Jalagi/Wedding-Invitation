import { randomUUID } from 'node:crypto';
import { requireAdminSession } from '../_lib/auth.js';
import { readJsonBody, sendJson, sendSafeError, type ApiRequest, type ApiResponse } from '../_lib/http.js';
import { getSupabaseAdmin } from '../_lib/supabaseAdmin.js';
import { ALLOWED_CARD_MIME_TYPES, verifyMagicBytes } from '../_lib/validation.js';

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB
const PRIVATE_BUCKET = 'private-wedding-cards';

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method !== 'POST') {
    sendSafeError(res, 405, 'Method not allowed.');
    return;
  }

  const session = await requireAdminSession(req);
  if (!session.authenticated) {
    sendSafeError(res, 401, 'Unauthorized. Owner sign-in required.');
    return;
  }

  try {
    // Allow base64 overhead (~14 MB JSON)
    const body = await readJsonBody<{
      mimeType?: unknown;
      contentBase64?: unknown;
    }>(req, 15 * 1024 * 1024);

    const mimeType = typeof body.mimeType === 'string' ? body.mimeType.trim().toLowerCase() : '';
    const contentBase64 = typeof body.contentBase64 === 'string' ? body.contentBase64.trim() : '';

    if (!ALLOWED_CARD_MIME_TYPES.has(mimeType)) {
      sendSafeError(res, 400, 'Unsupported file type. Only JPG, PNG, and PDF files are allowed.');
      return;
    }

    if (!contentBase64) {
      sendSafeError(res, 400, 'Missing file contents.');
      return;
    }

    const buffer = Buffer.from(contentBase64, 'base64');
    if (buffer.length === 0 || buffer.length > MAX_UPLOAD_BYTES) {
      sendSafeError(res, 400, 'File exceeds the 10 MB maximum size limit.');
      return;
    }

    if (!verifyMagicBytes(buffer, mimeType)) {
      sendSafeError(res, 400, 'File signature does not match declared JPEG, PNG, or PDF format.');
      return;
    }

    const supabase = getSupabaseAdmin();
    if (!supabase) {
      // Validated successfully even if private bucket isn't configured yet
      sendJson(res, 200, {
        validated: true,
        storedRemotely: false,
        message: 'Card validated securely (no cloud bucket configured for archival).',
      });
      return;
    }

    // Ensure bucket exists and is strictly private (never public)
    const { data: buckets } = await supabase.storage.listBuckets();
    const exists = buckets?.some((b) => b.name === PRIVATE_BUCKET);
    if (!exists) {
      await supabase.storage.createBucket(PRIVATE_BUCKET, {
        public: false,
        fileSizeLimit: MAX_UPLOAD_BYTES,
        allowedMimeTypes: ['image/jpeg', 'image/png', 'application/pdf'],
      });
    }

    const ext = mimeType === 'application/pdf' ? 'pdf' : mimeType === 'image/png' ? 'png' : 'jpg';
    const objectKey = `cards/${new Date().toISOString().slice(0, 10)}/${randomUUID()}.${ext}`;

    const { error } = await supabase.storage.from(PRIVATE_BUCKET).upload(objectKey, buffer, {
      contentType: mimeType,
      upsert: false,
    });

    if (error) {
      sendSafeError(res, 500, 'Unable to store wedding card privately.');
      return;
    }

    sendJson(res, 200, {
      validated: true,
      storedRemotely: true,
      objectKey,
    });
  } catch (err) {
    if (err instanceof Error && err.message === 'PAYLOAD_TOO_LARGE') {
      sendSafeError(res, 413, 'Uploaded file exceeds the 10 MB limit.');
      return;
    }
    sendSafeError(res, 400, 'Invalid upload request.');
  }
}
