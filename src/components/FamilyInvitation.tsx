import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown, ChevronUp, Users } from 'lucide-react';
import type { LanguageCode, WeddingData } from '../types/wedding';
import { getDictionary, pickLocalized } from '../hooks/useTranslation';
import { redactPhoneNumbersFromText } from '../utils/security';
import { RoyalSectionDivider, SacredKalash } from './ornaments/RoyalOrnaments';

interface FamilyInvitationProps {
  data: WeddingData;
  language: LanguageCode;
  reducedMotion: boolean;
}

export const FamilyInvitation: React.FC<FamilyInvitationProps> = ({
  data,
  language,
  reducedMotion,
}) => {
  const dict = getDictionary(language);
  const [showOriginalCard, setShowOriginalCard] = useState(false);

  return (
    <section id="family" className="relative py-16 sm:py-24 px-4">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={reducedMotion ? undefined : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.7 }}
          className="rounded-3xl bg-[#3A070D]/90 p-6 sm:p-12 royal-frame"
        >
          <div className="text-center">
            <SacredKalash className="w-12 h-14 mx-auto mb-2" />
            <p className="font-royal text-xs tracking-[0.26em] uppercase text-[#D4AF37]">
              {dict.family.kicker}
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-4xl text-gold-gradient">
              {dict.family.title}
            </h2>
            <RoyalSectionDivider />

            <blockquote className="mt-4 max-w-2xl mx-auto font-serif-editorial italic text-base sm:text-xl text-[#FDF8EE]/90 leading-relaxed">
              “{pickLocalized(data.poeticInvitation, language)}”
            </blockquote>
          </div>

          {/* Parents & Families Grid */}
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="rounded-2xl bg-[#2B0609]/80 border border-[#D4AF37]/40 p-5 text-center">
              <p className="text-xs font-royal tracking-[0.2em] uppercase text-[#D4AF37]">
                {dict.family.brideFamily}
              </p>
              <p className="mt-2 font-semibold text-base text-[#FDF8EE]">{data.bride.parents}</p>
              <p className="text-xs text-[#F6ECD9]/75 mt-1">{data.bride.residence}</p>
            </div>

            <div className="rounded-2xl bg-[#2B0609]/80 border border-[#D4AF37]/40 p-5 text-center">
              <p className="text-xs font-royal tracking-[0.2em] uppercase text-[#D4AF37]">
                {dict.family.groomFamily}
              </p>
              <p className="mt-2 font-semibold text-base text-[#FDF8EE]">{data.groom.parents}</p>
              <p className="text-xs text-[#F6ECD9]/75 mt-1">{data.groom.residence}</p>
            </div>
          </div>

          {/* Elders (Aaple Vinit) & Grandparents */}
          <div className="mt-6 rounded-2xl bg-[#2B0609]/70 border border-[#D4AF37]/30 p-5 sm:p-6 text-center">
            <p className="text-xs font-royal tracking-[0.2em] uppercase text-[#D4AF37]">
              {dict.family.elders}
            </p>
            <p className="mt-2 text-sm sm:text-base font-medium text-[#FDF8EE]">
              {data.eldersAapleVinit.join('  •  ')}
            </p>
            {(data.grandparents.brideGrandparents || data.grandparents.groomGrandparents) && (
              <div className="mt-3 pt-3 border-t border-[#D4AF37]/20 text-xs text-[#F6ECD9]/80 space-y-1">
                {data.grandparents.brideGrandparents && (
                  <p>
                    <span className="text-[#F3DC8A] font-medium">{dict.family.grandparents}:</span>{' '}
                    {data.grandparents.brideGrandparents}
                  </p>
                )}
                {data.grandparents.groomGrandparents && <p>{data.grandparents.groomGrandparents}</p>}
              </div>
            )}
          </div>

          {/* Inviting Family Members & Welcoming Committee */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
            {data.invitingFamilies.length > 0 && (
              <div className="rounded-2xl bg-[#2B0609]/70 border border-[#D4AF37]/30 p-5">
                <h3 className="flex items-center gap-2 text-xs font-royal tracking-[0.18em] uppercase text-[#D4AF37] mb-3">
                  <Users className="w-3.5 h-3.5" />
                  {dict.family.invitingMembers}
                </h3>
                <ul className="space-y-1.5 text-xs sm:text-sm text-[#F6ECD9]/90">
                  {data.invitingFamilies.map((pair) => (
                    <li key={pair.id} className="flex justify-between gap-3 border-b border-white/5 pb-1">
                      <span>{pair.wife}</span>
                      <span className="text-[#F3DC8A] text-right">{pair.husband}</span>
                    </li>
                  ))}
                </ul>
                {data.youngsters.length > 0 && (
                  <p className="mt-3 text-xs text-[#F6ECD9]/75 leading-relaxed">
                    <span className="text-[#D4AF37] font-medium">{dict.family.youngsters}: </span>
                    {data.youngsters.join(', ')}
                  </p>
                )}
              </div>
            )}

            {data.welcomingCommittee.length > 0 && (
              <div className="rounded-2xl bg-[#2B0609]/70 border border-[#D4AF37]/30 p-5">
                <h3 className="flex items-center gap-2 text-xs font-royal tracking-[0.18em] uppercase text-[#D4AF37] mb-3">
                  <Users className="w-3.5 h-3.5" />
                  {dict.family.welcoming}
                </h3>
                <ul className="space-y-1.5 text-xs sm:text-sm text-[#F6ECD9]/90">
                  {data.welcomingCommittee.map((pair) => (
                    <li key={pair.id} className="flex justify-between gap-3 border-b border-white/5 pb-1">
                      <span>{pair.wife}</span>
                      <span className="text-[#F3DC8A] text-right">{pair.husband}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Aadharstambh & Little Inviters */}
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
            {data.pillarsOfSupport.length > 0 && (
              <div className="rounded-xl bg-[#2B0609]/60 border border-[#D4AF37]/25 p-4 text-center">
                <p className="font-royal text-[11px] tracking-[0.18em] uppercase text-[#D4AF37]">
                  {dict.family.pillars}
                </p>
                <p className="mt-1.5 text-[#FDF8EE]/90">{data.pillarsOfSupport.join(', ')}</p>
              </div>
            )}
            {data.littleInviters.length > 0 && (
              <div className="rounded-xl bg-[#2B0609]/60 border border-[#D4AF37]/25 p-4 text-center">
                <p className="font-royal text-[11px] tracking-[0.18em] uppercase text-[#D4AF37]">
                  {dict.family.littleInviters}
                </p>
                <p className="mt-1.5 text-[#FDF8EE]/90">{data.littleInviters.join(', ')}</p>
              </div>
            )}
          </div>

          <p className="mt-7 text-center font-serif-editorial italic text-base sm:text-lg text-[#F3DC8A]">
            {pickLocalized(data.closingWish, language)}
          </p>

          {/* Toggle Original Marathi Text Reference */}
          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={() => setShowOriginalCard((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/40 bg-[#2B0609]/70 px-4 py-1.5 text-xs text-[#F3DC8A] hover:bg-[#4A0B11] transition cursor-pointer"
            >
              <span>
                {showOriginalCard ? dict.family.hideOriginalCard : dict.family.originalCardToggle}
              </span>
              {showOriginalCard ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>

            {showOriginalCard && (
              <pre className="mt-4 max-h-72 overflow-y-auto rounded-2xl bg-[#210406] border border-[#D4AF37]/30 p-4 text-left font-indic text-xs text-[#F6ECD9]/85 whitespace-pre-wrap leading-relaxed">
                {redactPhoneNumbersFromText(data.originalMarathiCardText)}
              </pre>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
};
