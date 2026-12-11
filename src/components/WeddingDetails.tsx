import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Clock, Eye, EyeOff, MapPin, Phone, Utensils, ExternalLink } from 'lucide-react';
import type { LanguageCode, WeddingData } from '../types/wedding';
import { getDictionary, pickLocalized } from '../hooks/useTranslation';
import { maskPhoneNumber } from '../utils/security';
import { RoyalSectionDivider } from './ornaments/RoyalOrnaments';

interface WeddingDetailsProps {
  data: WeddingData;
  language: LanguageCode;
  reducedMotion: boolean;
}

export const WeddingDetails: React.FC<WeddingDetailsProps> = ({
  data,
  language,
  reducedMotion,
}) => {
  const dict = getDictionary(language);
  const [revealContacts, setRevealContacts] = useState(false);

  const venueMapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    data.venue.googleMapsQuery || `${data.venue.name}, ${data.venue.address}`
  )}`;

  const pratanamMapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    data.pratanam.address
  )}`;

  return (
    <section id="details" className="relative py-16 sm:py-24 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center">
          <p className="font-royal text-xs tracking-[0.26em] uppercase text-[#D4AF37]">
            {dict.details.kicker}
          </p>
          <h2 className="mt-2 font-display text-2xl sm:text-4xl text-gold-gradient">
            {dict.details.title}
          </h2>
          <RoyalSectionDivider />
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Primary Wedding Muhurtham & Venue Card */}
          <motion.div
            initial={reducedMotion ? undefined : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65 }}
            className="rounded-3xl bg-ivory-card text-[#3A070D] p-6 sm:p-8 border-2 border-[#D4AF37] shadow-[0_20px_50px_rgba(0,0,0,0.45)] flex flex-col justify-between"
          >
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-[#5B0E14] px-3.5 py-1 text-xs font-royal tracking-[0.16em] uppercase text-[#F3DC8A]">
                <Calendar className="w-3.5 h-3.5" />
                {dict.details.muhurthamLabel}
              </div>

              <h3 className="mt-4 font-display text-2xl font-bold text-[#5B0E14]">
                {pickLocalized(data.ceremony.title, language)}
              </h3>

              <dl className="mt-5 space-y-3.5 text-sm">
                <div className="flex items-start gap-3">
                  <Calendar className="w-4 h-4 text-[#9C7420] shrink-0 mt-0.5" />
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-[#7A141D]">
                      {dict.details.dateLabel}
                    </dt>
                    <dd className="font-semibold text-[#2B0609]">
                      {pickLocalized(data.ceremony.dayName, language)}, {data.ceremony.displayDate}
                    </dd>
                    <dd className="text-xs text-[#5B0E14]/80 font-indic">
                      {pickLocalized(data.ceremony.hinduTithi, language)}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#9C7420] shrink-0 mt-0.5" />
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-[#7A141D]">
                      {dict.details.timeLabel}
                    </dt>
                    <dd className="font-semibold text-[#2B0609]">{data.ceremony.muhurthamTime}</dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Utensils className="w-4 h-4 text-[#9C7420] shrink-0 mt-0.5" />
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-[#7A141D]">
                      {dict.details.feastLabel}
                    </dt>
                    <dd className="text-[#2B0609]">{data.ceremony.feastTime}</dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#9C7420] shrink-0 mt-0.5" />
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-[#7A141D]">
                      {dict.details.venueLabel}
                    </dt>
                    <dd className="font-semibold text-[#2B0609]">{data.venue.name}</dd>
                    <dd className="text-[#4A0B11]/85">{data.venue.address}</dd>
                  </div>
                </div>
              </dl>
            </div>

            <a
              href={venueMapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#5B0E14] px-5 py-3 text-xs font-royal font-semibold tracking-[0.16em] uppercase text-[#F3DC8A] border border-[#D4AF37] hover:bg-[#7A141D] transition shadow-md"
            >
              <MapPin className="w-4 h-4" />
              <span>{dict.details.getDirections}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </motion.div>

          {/* Pratanam Ceremony & Optional Reception Card */}
          <motion.div
            initial={reducedMotion ? undefined : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, delay: 0.1 }}
            className="rounded-3xl bg-[#3A070D]/90 text-[#FDF8EE] p-6 sm:p-8 royal-frame flex flex-col justify-between"
          >
            <div>
              {data.pratanam.enabled && (
                <div>
                  <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/50 bg-[#5B0E14] px-3.5 py-1 text-xs font-royal tracking-[0.16em] uppercase text-[#F3DC8A]">
                    <Calendar className="w-3.5 h-3.5" />
                    {dict.details.pratanamLabel}
                  </div>

                  <h3 className="mt-4 font-display text-2xl text-gold-gradient">
                    {data.pratanam.hostName}
                  </h3>

                  <dl className="mt-4 space-y-3 text-sm text-[#F6ECD9]/90">
                    <div className="flex items-start gap-3">
                      <Calendar className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
                      <div>
                        <dd className="font-semibold text-[#FDF8EE]">
                          {pickLocalized(data.pratanam.dayName, language)}, {data.pratanam.date}
                        </dd>
                        <dd className="text-xs text-[#F3DC8A]">{data.pratanam.time}</dd>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <Utensils className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
                      <div>
                        <dt className="text-xs uppercase tracking-wider text-[#D4AF37]/85">
                          {dict.details.feastLabel}
                        </dt>
                        <dd>{data.pratanam.feastTime}</dd>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <MapPin className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
                      <dd>{data.pratanam.address}</dd>
                    </div>

                    {data.pratanam.contactNumbers.length > 0 && (
                      <div className="flex items-start gap-3">
                        <Phone className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
                        <dd className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                          {revealContacts ? (
                            data.pratanam.contactNumbers.map((num) => (
                              <a
                                key={num}
                                href={`tel:${num.replace(/[^\d+]/g, '')}`}
                                className="underline decoration-[#D4AF37]/60 hover:text-[#F3DC8A]"
                              >
                                {num}
                              </a>
                            ))
                          ) : (
                            <span className="text-[#F6ECD9]/80">
                              {data.pratanam.contactNumbers.map((n) => maskPhoneNumber(n)).join(', ')}
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => setRevealContacts((prev) => !prev)}
                            className="inline-flex items-center gap-1 rounded-full border border-[#D4AF37]/40 px-2.5 py-0.5 text-[11px] text-[#F3DC8A] hover:bg-[#5B0E14] transition cursor-pointer"
                          >
                            {revealContacts ? (
                              <>
                                <EyeOff className="w-3 h-3" />
                                <span>Hide</span>
                              </>
                            ) : (
                              <>
                                <Eye className="w-3 h-3" />
                                <span>Tap to view</span>
                              </>
                            )}
                          </button>
                        </dd>
                      </div>
                    )}
                  </dl>
                </div>
              )}

              {data.reception.enabled && data.reception.date && (
                <div className="mt-6 pt-5 border-t border-[#D4AF37]/25">
                  <p className="text-xs font-royal tracking-[0.2em] uppercase text-[#D4AF37]">
                    {dict.details.receptionLabel}
                  </p>
                  <p className="mt-1 font-semibold text-[#FDF8EE]">
                    {data.reception.date} • {data.reception.time}
                  </p>
                  <p className="text-sm text-[#F6ECD9]/85">{data.reception.venue}</p>
                  {data.reception.address && (
                    <p className="text-xs text-[#F6ECD9]/75">{data.reception.address}</p>
                  )}
                </div>
              )}
            </div>

            {data.pratanam.enabled && (
              <a
                href={pratanamMapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gold-foil px-5 py-3 text-xs font-royal font-bold tracking-[0.16em] uppercase text-[#2B0609] hover:brightness-110 transition shadow-md"
              >
                <MapPin className="w-4 h-4" />
                <span>{dict.details.pratanamDirections}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
};
