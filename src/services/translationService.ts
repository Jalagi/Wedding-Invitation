import type { LanguageCode, WeddingData } from '../types/wedding';
import { isSafeHttpUrl, sanitizeText } from '../utils/security';

export interface TranslationProvider {
  name: string;
  isAutomaticAvailable: boolean;
  unavailableReason?: string;
  translateText(text: string, sourceLang: 'mr', targetLang: LanguageCode): Promise<TranslationResponse>;
}

export interface TranslationResponse {
  translatedText: string;
  usedAutomaticProvider: boolean;
  notice?: string;
}

export interface ParsedCardFields {
  brideName?: string;
  groomName?: string;
  brideParents?: string;
  groomParents?: string;
  displayDate?: string;
  muhurthamTime?: string;
  venueAddress?: string;
  pratanamAddress?: string;
  contactNumbers: string[];
  unclearNotes: string[];
}

const CONFIGURED_ENDPOINT = import.meta.env.VITE_TRANSLATION_API_URL as string | undefined;

const MARATHI_TERM_GLOSSARY: Array<[RegExp, string]> = [
  [/चि\.सौ\.कां\./g, 'Chi. Sau. Kan.'],
  [/चि\./g, 'Chi.'],
  [/सौ\./g, 'Sau.'],
  [/श्री\./g, 'Shri.'],
  [/शुभविवाह/g, 'Shubhavivah (Auspicious Wedding)'],
  [/विवाहस्थळ/g, 'Wedding Venue'],
  [/प्रिती भोजन/g, 'Preeti Bhojan (Wedding Feast)'],
  [/प्रतानम स्थळ/g, 'Pratanam Venue'],
  [/आपले विनित/g, 'Warm Regards (Aaple Vinit)'],
  [/स्वागतोत्सुक/g, 'Welcoming Committee (Swagatotsuk)'],
  [/आधारस्तंभ/g, 'Pillars of Support'],
  [/छोटे निमंत्रण/g, 'Little Inviters'],
  [/गुरुवार/g, 'Thursday'],
  [/सोमवार/g, 'Monday'],
  [/रविवार/g, 'Sunday'],
  [/मंगळवार/g, 'Tuesday'],
  [/बुधवार/g, 'Wednesday'],
  [/शुक्रवार/g, 'Friday'],
  [/शनिवार/g, 'Saturday'],
  [/सकाळी/g, 'Morning'],
  [/दुपारी|दु\./g, 'Afternoon'],
  [/सायंकाळी/g, 'Evening'],
];

class ConfigurableTranslationService implements TranslationProvider {
  public name = CONFIGURED_ENDPOINT ? 'Configured Translation API' : 'Offline Glossary & Manual Review';
  public isAutomaticAvailable = Boolean(CONFIGURED_ENDPOINT);
  public unavailableReason = CONFIGURED_ENDPOINT
    ? undefined
    : 'No automatic translation provider endpoint (VITE_TRANSLATION_API_URL) is configured. Common Marathi honorifics are mapped automatically, and all text remains editable for manual review.';

  public async translateText(
    text: string,
    sourceLang: 'mr',
    targetLang: LanguageCode
  ): Promise<TranslationResponse> {
    if (!text.trim() || targetLang === 'mr') {
      return { translatedText: text, usedAutomaticProvider: false };
    }

    if (CONFIGURED_ENDPOINT && isSafeHttpUrl(CONFIGURED_ENDPOINT)) {
      try {
        const res = await fetch(CONFIGURED_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            q: text.slice(0, 5000),
            source: sourceLang,
            target: targetLang,
            format: 'text',
          }),
        });

        if (res.ok) {
          const data = (await res.json()) as { translatedText?: string };
          if (data.translatedText) {
            return {
              translatedText: sanitizeText(data.translatedText, 8000),
              usedAutomaticProvider: true,
            };
          }
        }
      } catch {
        // fall through to manual fallback with notice
      }
    }

    let glossed = text;
    if (targetLang === 'en') {
      for (const [pattern, replacement] of MARATHI_TERM_GLOSSARY) {
        glossed = glossed.replace(pattern, replacement);
      }
    }

    return {
      translatedText: glossed,
      usedAutomaticProvider: false,
      notice:
        this.unavailableReason ??
        'Automatic translation service did not respond. Please review and refine the translated text manually below.',
    };
  }
}

export const translationService = new ConfigurableTranslationService();

/**
 * Extracts structured hints from raw Marathi OCR text without inventing missing data.
 */
export function parseExtractedMarathiCard(rawText: string): ParsedCardFields {
  const unclearNotes: string[] = [];
  const normalized = rawText.replace(/\r\n/g, '\n');

  const phoneMatches = normalized.match(/\b\d{10}\b/g) ?? [];
  const dateMatch = normalized.match(/(\d{1,2}\s*[/.-]\s*\d{1,2}\s*[/.-]\s*\d{2,4})/);
  const timeMatch = normalized.match(/(\d{1,2}\s*वा\.?\s*\d{0,2}\s*मि\.?|\d{1,2}:\d{2}\s*(?:AM|PM)?)/i);

  const brideMatch = normalized.match(/चि\.?\s*सौ\.?\s*कां\.?\s*([^\n(]+)/);
  const groomMatch = normalized.match(/चि\.?\s+([^\n(]+?)(?:\s*\(|$)/m);

  if (!brideMatch) {
    unclearNotes.push('Bride name could not be isolated cleanly from OCR — please verify manually.');
  }
  if (!groomMatch) {
    unclearNotes.push('Groom name could not be isolated cleanly from OCR — please verify manually.');
  }
  if (!dateMatch) {
    unclearNotes.push('Wedding date pattern not clearly detected — please verify date and day.');
  }

  return {
    brideName: brideMatch?.[1] ? sanitizeText(brideMatch[1], 100) : undefined,
    groomName: groomMatch?.[1] ? sanitizeText(groomMatch[1], 100) : undefined,
    displayDate: dateMatch?.[1] ? sanitizeText(dateMatch[1].replace(/\s+/g, ''), 40) : undefined,
    muhurthamTime: timeMatch?.[1] ? sanitizeText(timeMatch[1], 40) : undefined,
    contactNumbers: Array.from(new Set(phoneMatches)),
    unclearNotes,
  };
}

export function mergeParsedFieldsIntoWeddingData(
  current: WeddingData,
  parsed: ParsedCardFields,
  rawMarathiText: string
): WeddingData {
  return {
    ...current,
    isSampleData: false,
    bride: {
      ...current.bride,
      name: parsed.brideName || current.bride.name,
    },
    groom: {
      ...current.groom,
      name: parsed.groomName || current.groom.name,
    },
    ceremony: {
      ...current.ceremony,
      displayDate: parsed.displayDate || current.ceremony.displayDate,
      muhurthamTime: parsed.muhurthamTime || current.ceremony.muhurthamTime,
    },
    pratanam: {
      ...current.pratanam,
      contactNumbers:
        parsed.contactNumbers.length > 0 ? parsed.contactNumbers : current.pratanam.contactNumbers,
    },
    originalMarathiCardText: rawMarathiText,
    extractedUnclearNotes: parsed.unclearNotes,
    updatedAt: new Date().toISOString(),
  };
}
