import React from 'react';
import { motion } from 'framer-motion';
import type { LanguageCode, WeddingData } from '../types/wedding';
import { getDictionary, pickLocalized } from '../hooks/useTranslation';
import { KolamMandala, RoyalSectionDivider } from './ornaments/RoyalOrnaments';

interface WeddingAnnouncementProps {
  data: WeddingData;
  language: LanguageCode;
  reducedMotion: boolean;
}

export const WeddingAnnouncement: React.FC<WeddingAnnouncementProps> = ({
  data,
  language,
  reducedMotion,
}) => {
  const dict = getDictionary(language);

  return (
    <section
      id="announcement"
      className="relative py-16 sm:py-24 px-4 overflow-hidden"
    >
      <div className="max-w-3xl mx-auto">
        <motion.div
          initial={reducedMotion ? undefined : { opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.75 }}
          className="relative rounded-3xl bg-[#3A070D]/90 px-6 py-12 sm:px-12 sm:py-16 text-center royal-frame"
        >
          {/* Decorative Corner Kolam */}
          <div className="pointer-events-none absolute -top-20 -right-20 opacity-10">
            <KolamMandala className="w-64 h-64" />
          </div>
          <div className="pointer-events-none absolute -bottom-20 -left-20 opacity-10">
            <KolamMandala className="w-64 h-64" />
          </div>

          <p className="font-royal text-xs sm:text-sm tracking-[0.26em] uppercase text-[#F3DC8A]">
            {pickLocalized(data.ceremony.title, language)}
          </p>

          <p className="mt-4 font-serif-editorial italic text-lg sm:text-xl text-[#F6ECD9]/90">
            {dict.announcement.togetherWith}
          </p>

          <RoyalSectionDivider className="my-2" />

          {/* Bride Name */}
          <div className="mt-4">
            <p className="text-xs tracking-[0.22em] uppercase text-[#D4AF37]/85">
              {data.bride.honorific}
            </p>
            <h2 className="mt-1 font-display text-4xl sm:text-6xl font-bold text-gold-gradient tracking-wide leading-tight">
              {data.bride.name}
            </h2>
            {data.bride.qualification && (
              <p className="mt-1 text-xs font-royal tracking-[0.2em] text-[#F3DC8A]/90">
                ({data.bride.qualification})
              </p>
            )}
            <p className="mt-2 font-serif-editorial text-sm sm:text-base text-[#F6ECD9]/85">
              {dict.announcement.daughterOf}{' '}
              <span className="text-[#FDE68A] font-medium">{data.bride.parents}</span>
            </p>
            <p className="text-xs text-[#F6ECD9]/70">
              {dict.announcement.from}: {data.bride.residence}
            </p>
          </div>

          {/* Traditional Heart & Lotus Crest */}
          <div className="my-6 flex items-center justify-center gap-4">
            <span className="h-[1px] w-16 bg-gradient-to-r from-transparent to-[#D4AF37]" />
            <motion.div
              animate={reducedMotion ? undefined : { scale: [1, 1.12, 1] }}
              transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
              className="flex h-12 w-12 items-center justify-center rounded-full border border-[#D4AF37] bg-[#5B0E14] text-2xl text-[#F3DC8A] shadow-[0_0_24px_rgba(212,175,55,0.4)]"
              aria-label="Heart"
            >
              ♥
            </motion.div>
            <span className="h-[1px] w-16 bg-gradient-to-l from-transparent to-[#D4AF37]" />
          </div>

          {/* Groom Name */}
          <div>
            <p className="text-xs tracking-[0.22em] uppercase text-[#D4AF37]/85">
              {data.groom.honorific}
            </p>
            <h2 className="mt-1 font-display text-4xl sm:text-6xl font-bold text-gold-gradient tracking-wide leading-tight">
              {data.groom.name}
            </h2>
            {data.groom.qualification && (
              <p className="mt-1 text-xs font-royal tracking-[0.2em] text-[#F3DC8A]/90">
                ({data.groom.qualification})
              </p>
            )}
            <p className="mt-2 font-serif-editorial text-sm sm:text-base text-[#F6ECD9]/85">
              {dict.announcement.sonOf}{' '}
              <span className="text-[#FDE68A] font-medium">{data.groom.parents}</span>
            </p>
            <p className="text-xs text-[#F6ECD9]/70">
              {dict.announcement.from}: {data.groom.residence}
            </p>
          </div>

          <RoyalSectionDivider className="mt-7 mb-4" />

          <p className="font-serif-editorial italic text-lg sm:text-2xl text-[#FDF8EE] max-w-xl mx-auto leading-relaxed">
            {dict.announcement.requestPleasure}
          </p>
        </motion.div>
      </div>
    </section>
  );
};
