import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Copy, HeartHandshake, Send, Share2 } from 'lucide-react';
import type { LanguageCode, RsvpEntry, WeddingData } from '../types/wedding';
import { getDictionary } from '../hooks/useTranslation';
import { submitRsvp } from '../services/storageService';
import { isSafeHttpUrl, sanitizeText } from '../utils/security';
import { BrassDiya, KolamMandala, RoyalSectionDivider } from './ornaments/RoyalOrnaments';
import { MeenakshiGopuram } from './ornaments/MeenakshiGopuram';

interface ClosingSectionProps {
  data: WeddingData;
  language: LanguageCode;
  reducedMotion: boolean;
  onRsvpSubmitted?: (entry: RsvpEntry) => void;
}

export const ClosingSection: React.FC<ClosingSectionProps> = ({
  data,
  language,
  reducedMotion,
  onRsvpSubmitted,
}) => {
  const dict = getDictionary(language);

  const [guestName, setGuestName] = useState('');
  const [attendees, setAttendees] = useState(2);
  const [status, setStatus] = useState<'attending' | 'not_attending'>('attending');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);
  const [rsvpError, setRsvpError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const overrideUrl = data.publicUrlOverride?.trim() || '';
  const publicUrl =
    (overrideUrl && isSafeHttpUrl(overrideUrl) ? overrideUrl : '') ||
    (typeof window !== 'undefined' ? window.location.origin + window.location.pathname : '');

  const whatsappText = `With great joy, we invite you and your family to celebrate our special occasion.\n\nPlease join us and bless the couple.\n\nView our wedding invitation here:\n${publicUrl}\n\nWith love,\nOur Family`;

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(whatsappText)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2600);
    } catch {
      // ignore
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: `${data.bride.name} & ${data.groom.name} — Wedding Invitation`,
          text: whatsappText,
          url: publicUrl,
        });
      } catch {
        // user cancelled
      }
    }
  };

  const handleRsvpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = sanitizeText(guestName, 100);
    if (cleanName.length < 2) {
      setRsvpError('Please enter your name (at least 2 characters).');
      return;
    }
    setSubmitting(true);
    setRsvpError(null);
    try {
      const result = await submitRsvp({
        guestName: cleanName,
        attendees,
        status,
        message: sanitizeText(message, 500),
      });
      if (!result.ok || !result.entry) {
        setRsvpError(result.error || 'Unable to submit RSVP right now.');
        return;
      }
      setSubmittedSuccess(true);
      setGuestName('');
      setMessage('');
      onRsvpSubmitted?.(result.entry);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="closing" className="relative py-16 sm:py-24 px-4 overflow-hidden">
      <div className="max-w-4xl mx-auto space-y-10">
        {/* RSVP & Share Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* RSVP Form */}
          <motion.div
            initial={reducedMotion ? undefined : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65 }}
            className="rounded-3xl bg-ivory-card text-[#3A070D] p-6 sm:p-8 border-2 border-[#D4AF37] shadow-2xl"
          >
            <div className="flex items-center gap-2 text-[#5B0E14]">
              <HeartHandshake className="w-5 h-5 text-[#9C7420]" />
              <h3 className="font-display text-xl font-bold">{dict.closing.rsvpTitle}</h3>
            </div>

            {submittedSuccess ? (
              <div className="mt-6 rounded-2xl bg-[#1B3B2B] text-[#FDF8EE] p-5 text-center border border-[#D4AF37]">
                <Check className="w-8 h-8 mx-auto text-[#F3DC8A] mb-2" />
                <p className="font-medium text-sm">{dict.closing.rsvpSuccess}</p>
                <button
                  type="button"
                  onClick={() => setSubmittedSuccess(false)}
                  className="mt-3 text-xs underline text-[#F3DC8A] cursor-pointer"
                >
                  Submit another response
                </button>
              </div>
            ) : (
              <form onSubmit={handleRsvpSubmit} className="mt-5 space-y-4 text-sm">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#5B0E14] mb-1">
                    {dict.closing.guestName}
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder={dict.closing.guestNamePlaceholder}
                    className="w-full rounded-xl border border-[#D4AF37]/70 bg-white/85 px-3.5 py-2.5 text-[#2B0609] placeholder:text-[#5B0E14]/45 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#5B0E14] mb-1">
                      {dict.closing.attendees}
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={attendees}
                      onChange={(e) => setAttendees(Math.max(1, Number(e.target.value) || 1))}
                      className="w-full rounded-xl border border-[#D4AF37]/70 bg-white/85 px-3.5 py-2.5 text-[#2B0609] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#5B0E14] mb-1">
                      Status
                    </label>
                    <select
                      value={status}
                      onChange={(e) =>
                        setStatus(e.target.value === 'not_attending' ? 'not_attending' : 'attending')
                      }
                      className="w-full rounded-xl border border-[#D4AF37]/70 bg-white/85 px-3 py-2.5 text-[#2B0609] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                    >
                      <option value="attending">{dict.closing.attending}</option>
                      <option value="not_attending">{dict.closing.notAttending}</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#5B0E14] mb-1">
                    {dict.closing.blessingsNote}
                  </label>
                  <textarea
                    rows={2}
                    maxLength={500}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={dict.closing.blessingsPlaceholder}
                    className="w-full rounded-xl border border-[#D4AF37]/70 bg-white/85 px-3.5 py-2 text-[#2B0609] placeholder:text-[#5B0E14]/45 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                  />
                </div>

                {rsvpError && (
                  <p className="text-xs text-red-800 bg-red-100 border border-red-300 rounded-xl px-3 py-2">
                    {rsvpError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#5B0E14] px-5 py-3 text-xs font-royal font-semibold tracking-[0.16em] uppercase text-[#F3DC8A] border border-[#D4AF37] hover:bg-[#7A141D] disabled:opacity-60 transition cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{dict.closing.submitRsvp}</span>
                </button>
              </form>
            )}
          </motion.div>

          {/* Share Invitation Card */}
          <motion.div
            initial={reducedMotion ? undefined : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, delay: 0.1 }}
            className="rounded-3xl bg-[#3A070D]/90 p-6 sm:p-8 royal-frame flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center gap-2 text-[#F3DC8A]">
                <Share2 className="w-5 h-5" />
                <h3 className="font-display text-xl">{dict.closing.shareTitle}</h3>
              </div>
              <p className="mt-2 text-sm text-[#F6ECD9]/80">{dict.closing.shareSubtitle}</p>

              <div className="mt-5 rounded-2xl bg-[#240407] border border-[#D4AF37]/30 p-4 text-xs text-[#F6ECD9]/80 whitespace-pre-line leading-relaxed">
                {whatsappText}
              </div>
            </div>

            <div className="mt-5 space-y-3">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1B5E38] hover:bg-[#237547] px-5 py-3 text-xs font-royal font-semibold tracking-[0.16em] uppercase text-white border border-[#D4AF37]/60 transition shadow-md"
              >
                <Share2 className="w-4 h-4" />
                <span>{dict.closing.shareWhatsapp}</span>
              </a>

              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-gold-foil px-4 py-2.5 text-xs font-royal font-bold tracking-[0.12em] uppercase text-[#2B0609] hover:brightness-110 transition cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? dict.closing.linkCopied : dict.closing.copyLink}</span>
                </button>

                {typeof navigator !== 'undefined' && 'share' in navigator && (
                  <button
                    type="button"
                    onClick={handleNativeShare}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#D4AF37]/60 bg-[#2B0609] px-4 py-2.5 text-xs font-medium text-[#F3DC8A] hover:bg-[#4A0B11] transition cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">{dict.closing.nativeShare}</span>
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Final Royal Floral Closing Scene */}
        <motion.div
          initial={reducedMotion ? undefined : { opacity: 0, scale: 0.96 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.8 }}
          className="relative rounded-3xl bg-gradient-to-b from-[#490A10] to-[#260407] px-6 py-12 text-center royal-frame overflow-hidden"
        >
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-10">
            <KolamMandala className="w-72 h-72 animate-mandala-slow" />
          </div>
          <div className="relative z-10 flex flex-col items-center">
            <motion.div
              initial={reducedMotion ? undefined : { opacity: 0, y: 22, scale: 0.95 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.85, ease: 'easeOut' }}
              className="flex items-end justify-center gap-3 sm:gap-6 mb-4 pointer-events-none select-none"
            >
              <BrassDiya className="w-10 h-10 sm:w-12 sm:h-12 shrink-0" />
              <MeenakshiGopuram
                variant="shrine"
                className="w-40 sm:w-52 h-auto drop-shadow-[0_12px_26px_rgba(0,0,0,0.55)]"
              />
              <BrassDiya className="w-10 h-10 sm:w-12 sm:h-12 shrink-0" />
            </motion.div>
            <h2 className="font-display text-2xl sm:text-4xl text-gold-gradient max-w-2xl leading-snug">
              {dict.closing.headline}
            </h2>
            <RoyalSectionDivider className="my-2" />
            <p className="font-serif-editorial italic text-xl sm:text-2xl text-[#FDE68A]">
              {dict.closing.subline}
            </p>
            <p className="mt-3 font-royal text-xs tracking-[0.22em] uppercase text-[#F6ECD9]/80">
              {data.bride.name} ♥ {data.groom.name} • {data.ceremony.displayDate}
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
