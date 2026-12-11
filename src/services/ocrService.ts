import { createWorker } from 'tesseract.js';
import * as pdfjsLib from 'pdfjs-dist';
import { validateUploadedCardFile } from '../utils/security';

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

export interface OcrProgress {
  stage: string;
  progress: number; // 0 to 100
}

export interface OcrExtractionResult {
  rawText: string;
  confidence: number;
  previewImageUrl: string;
  pageCount: number;
  detectedMime: 'image/jpeg' | 'image/png' | 'application/pdf';
}

const MAX_RENDER_DIMENSION = 2400;

async function renderPdfToDataUrls(file: File): Promise<{ urls: string[]; pageCount: number }> {
  const buffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({
    data: buffer,
  }).promise;
  const maxPages = Math.min(pdf.numPages, 3);
  const urls: string[] = [];

  for (let pageNum = 1; pageNum <= maxPages; pageNum += 1) {
    const page = await pdf.getPage(pageNum);
    const baseViewport = page.getViewport({ scale: 1.0 });
    const scale = Math.min(2.0, MAX_RENDER_DIMENSION / Math.max(baseViewport.width, baseViewport.height, 1));
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    if (!context) continue;
    canvas.width = Math.round(viewport.width);
    canvas.height = Math.round(viewport.height);
    await page.render({ canvasContext: context, viewport, canvas }).promise;
    urls.push(canvas.toDataURL('image/png'));
  }

  return { urls, pageCount: pdf.numPages };
}

/**
 * Re-encodes raster images through an offscreen canvas to strip EXIF/GPS metadata
 * and ensure the preview is a sanitized PNG bitmap.
 */
async function sanitizeImageToPngDataUrl(file: File): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Image could not be decoded safely.'));
      el.src = objectUrl;
    });

    const scale = Math.min(1, MAX_RENDER_DIMENSION / Math.max(img.naturalWidth, img.naturalHeight, 1));
    const width = Math.max(1, Math.round(img.naturalWidth * scale));
    const height = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Unable to initialize image sanitizer.');
    }
    ctx.drawImage(img, 0, 0, width, height);
    return canvas.toDataURL('image/png');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function extractMarathiTextFromCard(
  file: File,
  onProgress?: (status: OcrProgress) => void
): Promise<OcrExtractionResult> {
  onProgress?.({ stage: 'Validating file signature & size...', progress: 5 });
  const validation = await validateUploadedCardFile(file);
  if (!validation.valid || !validation.detectedMime) {
    throw new Error(validation.error || 'Uploaded file failed security validation.');
  }

  const isPdf = validation.detectedMime === 'application/pdf';
  onProgress?.({ stage: isPdf ? 'Rendering PDF pages...' : 'Sanitizing wedding card image...', progress: 15 });

  let imageSources: string[] = [];
  let pageCount = 1;

  if (isPdf) {
    const rendered = await renderPdfToDataUrls(file);
    imageSources = rendered.urls;
    pageCount = rendered.pageCount;
  } else {
    imageSources = [await sanitizeImageToPngDataUrl(file)];
  }

  if (imageSources.length === 0) {
    throw new Error('Could not extract any readable image frames from the uploaded card.');
  }

  onProgress?.({ stage: 'Initializing Marathi + English OCR engine...', progress: 25 });

  const worker = await createWorker(['mar', 'eng'], 1, {
    logger: (m) => {
      if (m.status === 'recognizing text' && typeof m.progress === 'number') {
        onProgress?.({
          stage: 'Recognizing Marathi & English text...',
          progress: Math.round(35 + m.progress * 60),
        });
      }
    },
  });

  try {
    const texts: string[] = [];
    let totalConfidence = 0;

    for (let i = 0; i < imageSources.length; i += 1) {
      const result = await worker.recognize(imageSources[i]);
      texts.push(result.data.text.trim());
      totalConfidence += result.data.confidence;
    }

    onProgress?.({ stage: 'Extraction complete', progress: 100 });

    return {
      rawText: texts.filter(Boolean).join('\n\n--- Page Break ---\n\n'),
      confidence: Math.round(totalConfidence / imageSources.length),
      previewImageUrl: imageSources[0],
      pageCount,
      detectedMime: validation.detectedMime,
    };
  } finally {
    await worker.terminate();
  }
}
