import { createWorker } from 'tesseract.js';
import * as pdfjsLib from 'pdfjs-dist';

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
}

async function renderPdfToDataUrls(file: File): Promise<{ urls: string[]; pageCount: number }> {
  const buffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
  const maxPages = Math.min(pdf.numPages, 3);
  const urls: string[] = [];

  for (let pageNum = 1; pageNum <= maxPages; pageNum += 1) {
    const page = await pdf.getPage(pageNum);
    const viewport = page.getViewport({ scale: 2.0 });
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    if (!context) continue;
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    await page.render({ canvasContext: context, viewport, canvas }).promise;
    urls.push(canvas.toDataURL('image/png'));
  }

  return { urls, pageCount: pdf.numPages };
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Unable to read uploaded file'));
    reader.readAsDataURL(file);
  });
}

export async function extractMarathiTextFromCard(
  file: File,
  onProgress?: (status: OcrProgress) => void
): Promise<OcrExtractionResult> {
  const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
  onProgress?.({ stage: isPdf ? 'Rendering PDF pages...' : 'Loading wedding card image...', progress: 10 });

  let imageSources: string[] = [];
  let pageCount = 1;

  if (isPdf) {
    const rendered = await renderPdfToDataUrls(file);
    imageSources = rendered.urls;
    pageCount = rendered.pageCount;
  } else {
    imageSources = [await readFileAsDataUrl(file)];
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
    };
  } finally {
    await worker.terminate();
  }
}
