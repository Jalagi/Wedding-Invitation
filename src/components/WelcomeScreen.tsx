import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, VolumeX, Sparkles } from 'lucide-react';
import type { LanguageCode, WeddingData } from '../types/wedding';
import { getDictionary, pickLocalized } from '../hooks/useTranslation';
import {
  BrassDiya,
  KolamMandala,
  MangoLeafToranam,
  SacredKalash,
  TempleBell,
} from './ornaments/RoyalOrnaments';
import { LanguageSelector } from './LanguageSelector';

interface WelcomeScreenProps {
  data: WeddingData;
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  isOpen: boolean;
  onStartOpen?: () => void;
  onOpen: () => void;
  isSoundPlaying: boolean;
  onToggleSound: () => void;
  reducedMotion: boolean;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  data,
  language,
  onLanguageChange,
  isOpen,
  onStartOpen,
  onOpen,
  isSoundPlaying,
  onToggleSound,
  reducedMotion,
}) => {
  const dict = getDictionary(language);
  const [doorsOpening, setDoorsOpening] = useState(false);

  const handleOpenClick = () => {
    if (doorsOpening) return;
    // Start background music immediately inside the user click gesture (required by mobile browsers)
    onStartOpen?.();
    setDoorsOpening(true);
    setTimeout(() => {
      onOpen();
    }, reducedMotion ? 120 : 950);
  };

  return (
    <AnimatePresence>
      {!isOpen && (
        <motion.section
          key="welcome-cover"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.65, ease: 'easeInOut' } }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-between overflow-hidden bg-royal-velvet bg-silk-texture px-4 py-5 sm:py-8"
          aria-label="Wedding Invitation Cover"
        >
          {/* Temple Door / Royal Curtain Opening Overlay */}
          {doorsOpening && !reducedMotion && (
            <div className="pointer-events-none fixed inset-0 z-50 flex">
              <motion.div
                initial={{ x: 0 }}
                animate={{ x: '-100%' }}
                transition={{ duration: 0.95, ease: [0.65, 0, 0.35, 1] }}
                className="w-1/2 h-full bg-gradient-to-r from-[#2A0508] via-[#5B0E14] to-[#3B070C] border-r-2 border-[#D4AF37] shadow-2xl"
              />
              <motion.div
                initial={{ x: 0 }}
                animate={{ x: '100%' }}
                transition={{ duration: 0.95, ease: [0.65, 0, 0.35, 1] }}
                className="w-1/2 h-full bg-gradient-to-l from-[#2A0508] via-[#5B0E14] to-[#3B070C] border-l-2 border-[#D4AF37] shadow-2xl"
              />
            </div>
          )}

          {/* Top Mango Leaf Toranam */}
          <div className="pointer-events-none absolute top-0 left-0 right-0 z-10">
            <MangoLeafToranam className="w-full h-14 sm:h-20" />
          </div>

          {/* Hanging Temple Bells */}
          <div className="pointer-events-none absolute top-4 left-3 sm:left-10 z-10 opacity-90">
            <TempleBell className="w-10 h-20 sm:w-14 sm:h-28" delay={0} />
          </div>
          <div className="pointer-events-none absolute top-4 right-3 sm:right-10 z-10 opacity-90">
            <TempleBell className="w-10 h-20 sm:w-14 sm:h-28" delay={1.2} />
          </div>

          {/* Top Controls Bar */}
          <div className="relative z-20 flex w-full max-w-xl items-center justify-between pt-8 sm:pt-10">
            <button
              type="button"
              onClick={onToggleSound}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/45 bg-[#2A0508]/85 px-3 py-1.5 text-xs font-medium text-[#F3DC8A] backdrop-blur-md hover:bg-[#3E080D] transition cursor-pointer"
              aria-label={isSoundPlaying ? dict.welcome.soundOn : dict.welcome.soundOff}
            >
              {isSoundPlaying ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span>{isSoundPlaying ? dict.welcome.soundOn : dict.welcome.soundOff}</span>
            </button>
            <LanguageSelector language={language} onChange={onLanguageChange} />
          </div>

          {/* Central Royal Card */}
          <motion.div
            initial={reducedMotion ? undefined : { opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="relative z-20 my-auto w-full max-w-lg rounded-2xl bg-[#38070C]/85 px-5 py-7 sm:px-9 sm:py-10 text-center royal-frame backdrop-blur-sm"
          >
            {/* Background Rotating Kolam Mandala */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-15 overflow-hidden rounded-2xl">
              <KolamMandala className="w-80 h-80 animate-mandala-slow" />
            </div>

            <div className="relative z-10 flex flex-col items-center">
              <SacredKalash className="w-12 h-14 sm:w-14 sm:h-16 mb-2" />

              <p className="font-royal text-xs sm:text-sm tracking-[0.22em] text-[#F3DC8A] uppercase">
                {dict.welcome.sacredTop}
              </p>

              <p className="mt-2 font-indic text-[11px] sm:text-xs text-[#F6ECD9]/80 leading-relaxed max-w-md">
                {pickLocalized(data.invocations, language)}
              </p>

              <div className="my-4 h-[1px] w-32 bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent" />

              <p className="font-serif-editorial italic text-base sm:text-lg text-[#F6ECD9]/90">
                {dict.welcome.blessingLine}
              </p>

              <h1 className="mt-2 font-display text-xl sm:text-3xl font-bold tracking-[0.12em] text-gold-gradient leading-snug">
                {dict.welcome.cordiallyInvited}
              </h1>

              <p className="mt-3 font-serif-editorial text-lg sm:text-xl text-[#FDE68A]/95 tracking-wide">
                {data.bride.name} <span className="text-[#D4AF37] mx-1">&amp;</span> {data.groom.name}
              </p>
              <p className="mt-0.5 text-xs tracking-[0.18em] uppercase text-[#F6ECD9]/75">
                {data.ceremony.displayDate} • {data.venue.city}
              </p>

              <motion.button
                type="button"
                onClick={handleOpenClick}
                whileHover={reducedMotion ? undefined : { scale: 1.04 }}
                whileTap={reducedMotion ? undefined : { scale: 0.97 }}
                className="mt-6 inline-flex items-center gap-2.5 rounded-full bg-gold-foil px-7 py-3.5 text-xs sm:text-sm font-royal font-bold tracking-[0.18em] text-[#2A0508] shadow-[0_8px_28px_rgba(212,175,55,0.42)] hover:brightness-110 transition cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>{dict.welcome.openButton}</span>
              </motion.button>
            </div>
          </motion.div>

          {/* Bottom Brass Diyas */}
          <div className="relative z-20 flex w-full max-w-lg items-end justify-between px-4 pb-1">
            <BrassDiya className="w-12 h-12 sm:w-14 sm:h-14" />
            <p className="text-[11px] tracking-[0.2em] uppercase text-[#D4AF37]/80 text-center font-royal">
              {data.senderFirm.senderName}
            </p>
            <BrassDiya className="w-12 h-12 sm:w-14 sm:h-14" />
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
};
