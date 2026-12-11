import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, FileText, Loader2, Upload } from 'lucide-react';
import type { LanguageCode, WeddingData } from '../types/wedding';
import { extractMarathiTextFromCard, type OcrProgress } from '../services/ocrService';
import { uploadProtectedWeddingCard } from '../services/storageService';
import {
  mergeParsedFieldsIntoWeddingData,
  parseExtractedMarathiCard,
  translationService,
} from '../services/translationService';
import { sanitizeText } from '../utils/security';

interface WeddingCardUploaderProps {
  currentData: WeddingData;
  language: LanguageCode;
  onApplyExtractedData: (updated: WeddingData) => void;
}

export const WeddingCardUploader: React.FC<WeddingCardUploaderProps> = ({
  currentData,
  language,
  onApplyExtractedData,
}) => {
  const [ocrProgress, setOcrProgress] = useState<OcrProgress | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [confidence, setConfidence] = useState<number | null>(null);

  // Review Dashboard State
  const [rawMarathiText, setRawMarathiText] = useState('');
  const [translatedMessage, setTranslatedMessage] = useState('');
  const [translationNotice, setTranslationNotice] = useState<string | null>(null);
  const [brideName, setBrideName] = useState('');
  const [groomName, setGroomName] = useState('');
  const [displayDate, setDisplayDate] = useState('');
  const [muhurthamTime, setMuhurthamTime] = useState('');
  const [contacts, setContacts] = useState('');
  const [unclearNotes, setUnclearNotes] = useState<string[]>([]);
  const [hasExtracted, setHasExtracted] = useState(false);
  const [confirmReplace, setConfirmReplace] = useState(false);
  const [appliedMessage, setAppliedMessage] = useState<string | null>(null);

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setAppliedMessage(null);
    setConfirmReplace(false);
    setHasExtracted(false);

    try {
      const result = await extractMarathiTextFromCard(file, (prog) => setOcrProgress(prog));
      setPreviewUrl(result.previewImageUrl);
      setConfidence(result.confidence);
      setRawMarathiText(sanitizeText(result.rawText, 12000));

      const parsed = parseExtractedMarathiCard(result.rawText);
      setBrideName(sanitizeText(parsed.brideName || currentData.bride.name, 100));
      setGroomName(sanitizeText(parsed.groomName || currentData.groom.name, 100));
      setDisplayDate(sanitizeText(parsed.displayDate || currentData.ceremony.displayDate, 40));
      setMuhurthamTime(sanitizeText(parsed.muhurthamTime || currentData.ceremony.muhurthamTime, 40));
      setContacts(sanitizeText(parsed.contactNumbers.join(', '), 80));
      setUnclearNotes(parsed.unclearNotes);

      const translation = await translationService.translateText(result.rawText, 'mr', language);
      setTranslatedMessage(sanitizeText(translation.translatedText, 8000));
      setTranslationNotice(translation.notice || null);
      setHasExtracted(true);

      // Securely validate and archive original card in private owner storage when available
      const uploadStatus = await uploadProtectedWeddingCard(file, result.detectedMime);
      if (uploadStatus.ok && uploadStatus.storedRemotely) {
        setAppliedMessage(uploadStatus.message);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to process the uploaded wedding card.');
    } finally {
      setOcrProgress(null);
    }
  };

  const handleConfirmPublish = () => {
    if (!confirmReplace) return;
    const contactList = contacts
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const parsed = parseExtractedMarathiCard(rawMarathiText);
    const merged = mergeParsedFieldsIntoWeddingData(
      currentData,
      {
        ...parsed,
        brideName: brideName.trim(),
        groomName: groomName.trim(),
        displayDate: displayDate.trim(),
        muhurthamTime: muhurthamTime.trim(),
        contactNumbers: contactList,
        unclearNotes,
      },
      rawMarathiText
    );

    if (translatedMessage.trim()) {
      merged.poeticInvitation = {
        ...merged.poeticInvitation,
        [language]: translatedMessage.trim(),
        mr: rawMarathiText.trim() || merged.poeticInvitation.mr,
      };
    }

    onApplyExtractedData(merged);
    setAppliedMessage('Extracted wedding card fields have been applied! Remember to click "Save Changes" above to persist.');
    setConfirmReplace(false);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-dashed border-[#D4AF37]/60 bg-[#2B0609]/60 p-6 text-center">
        <Upload className="w-8 h-8 mx-auto text-[#D4AF37] mb-2" />
        <h3 className="font-display text-lg text-[#F3DC8A]">
          Upload Replacement Marathi Wedding Card
        </h3>
        <p className="mt-1 text-xs text-[#F6ECD9]/75 max-w-lg mx-auto">
          Supports JPG, JPEG, PNG, and PDF. Runs Marathi + English OCR locally in your browser via Tesseract.js and opens a review form before updating live details.
        </p>

        <label className="mt-4 inline-flex items-center gap-2 rounded-full bg-gold-foil px-5 py-2.5 text-xs font-royal font-bold tracking-wider uppercase text-[#2B0609] cursor-pointer hover:brightness-110 transition">
          <FileText className="w-4 h-4" />
          <span>Choose Card Image or PDF</span>
          <input
            type="file"
            accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
            onChange={handleFileSelected}
            className="sr-only"
          />
        </label>

        {ocrProgress && (
          <div className="mt-4 max-w-md mx-auto">
            <div className="flex items-center justify-center gap-2 text-xs text-[#F3DC8A] mb-1.5">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>
                {ocrProgress.stage} ({ocrProgress.progress}%)
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-[#1C0305] overflow-hidden border border-[#D4AF37]/30">
              <div
                className="h-full bg-[#D4AF37] transition-all duration-200"
                style={{ width: `${ocrProgress.progress}%` }}
              />
            </div>
          </div>
        )}

        {error && (
          <p className="mt-4 text-xs text-red-300 bg-red-950/50 border border-red-400/40 rounded-xl px-4 py-2">
            {error}
          </p>
        )}
      </div>

      {hasExtracted && (
        <div className="rounded-2xl bg-[#260407] border border-[#D4AF37]/50 p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D4AF37]/25 pb-3">
            <div>
              <h4 className="font-display text-lg text-[#F3DC8A]">
                Extracted Card Review Dashboard
              </h4>
              <p className="text-xs text-[#F6ECD9]/75">
                Review and correct every field before replacing the current wedding invitation data.
                {confidence !== null ? ` (OCR confidence: ${confidence}%)` : ''}
              </p>
            </div>
          </div>

          {translationNotice && (
            <div className="flex items-start gap-2.5 rounded-xl bg-amber-950/60 border border-amber-400/40 p-3 text-xs text-amber-200">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" />
              <span>{translationNotice}</span>
            </div>
          )}

          {unclearNotes.length > 0 && (
            <div className="rounded-xl bg-[#4A0B11]/60 border border-[#D4AF37]/35 p-3 text-xs text-[#FDE68A] space-y-1">
              <p className="font-semibold">Fields flagged for manual confirmation:</p>
              <ul className="list-disc pl-5 space-y-0.5">
                {unclearNotes.map((note, idx) => (
                  <li key={idx}>{note}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="space-y-3">
              {previewUrl && (
                <div>
                  <p className="text-xs font-semibold text-[#D4AF37] mb-1">Card Preview</p>
                  <img
                    src={previewUrl}
                    alt="Uploaded wedding card preview"
                    className="max-h-56 w-full object-contain rounded-xl border border-[#D4AF37]/30 bg-black/40"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#D4AF37] mb-1">
                  Extracted Original Marathi Text (Editable)
                </label>
                <textarea
                  rows={7}
                  value={rawMarathiText}
                  onChange={(e) => setRawMarathiText(e.target.value)}
                  className="w-full rounded-xl bg-[#1A0305] border border-[#D4AF37]/40 p-3 text-xs font-indic text-[#FDF8EE] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                />
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#D4AF37] mb-1">Bride Name</label>
                  <input
                    type="text"
                    value={brideName}
                    onChange={(e) => setBrideName(e.target.value)}
                    className="w-full rounded-xl bg-[#1A0305] border border-[#D4AF37]/40 px-3 py-2 text-[#FDF8EE]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#D4AF37] mb-1">Groom Name</label>
                  <input
                    type="text"
                    value={groomName}
                    onChange={(e) => setGroomName(e.target.value)}
                    className="w-full rounded-xl bg-[#1A0305] border border-[#D4AF37]/40 px-3 py-2 text-[#FDF8EE]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#D4AF37] mb-1">Wedding Date</label>
                  <input
                    type="text"
                    value={displayDate}
                    onChange={(e) => setDisplayDate(e.target.value)}
                    className="w-full rounded-xl bg-[#1A0305] border border-[#D4AF37]/40 px-3 py-2 text-[#FDF8EE]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#D4AF37] mb-1">Muhurtham Time</label>
                  <input
                    type="text"
                    value={muhurthamTime}
                    onChange={(e) => setMuhurthamTime(e.target.value)}
                    className="w-full rounded-xl bg-[#1A0305] border border-[#D4AF37]/40 px-3 py-2 text-[#FDF8EE]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#D4AF37] mb-1">
                  Contact Numbers (comma separated)
                </label>
                <input
                  type="text"
                  value={contacts}
                  onChange={(e) => setContacts(e.target.value)}
                  className="w-full rounded-xl bg-[#1A0305] border border-[#D4AF37]/40 px-3 py-2 text-[#FDF8EE]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#D4AF37] mb-1">
                  Translated Invitation Text ({language.toUpperCase()}) — Editable
                </label>
                <textarea
                  rows={5}
                  value={translatedMessage}
                  onChange={(e) => setTranslatedMessage(e.target.value)}
                  className="w-full rounded-xl bg-[#1A0305] border border-[#D4AF37]/40 p-3 text-xs text-[#FDF8EE] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                />
              </div>

              <label className="flex items-start gap-2 rounded-xl bg-[#3A070D] border border-[#D4AF37]/40 p-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={confirmReplace}
                  onChange={(e) => setConfirmReplace(e.target.checked)}
                  className="mt-0.5 accent-[#D4AF37]"
                />
                <span className="text-xs text-[#F6ECD9]">
                  I have reviewed the extracted Marathi text and confirm replacing the active wedding invitation fields with these reviewed values.
                </span>
              </label>

              <button
                type="button"
                disabled={!confirmReplace}
                onClick={handleConfirmPublish}
                className="w-full rounded-full bg-gold-foil px-5 py-2.5 text-xs font-royal font-bold tracking-wider uppercase text-[#2B0609] disabled:opacity-45 hover:brightness-110 transition cursor-pointer"
              >
                Apply Extracted Details to Invitation
              </button>

              {appliedMessage && (
                <div className="flex items-center gap-2 text-xs text-emerald-300 bg-emerald-950/60 border border-emerald-400/40 rounded-xl p-3">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{appliedMessage}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
