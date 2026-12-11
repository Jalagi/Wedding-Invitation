import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import type { LanguageCode, WeddingData } from '../types/wedding';
import { getDictionary, pickLocalized } from '../hooks/useTranslation';
import { BrassDiya, RoyalSectionDivider } from './ornaments/RoyalOrnaments';

interface CountdownProps {
  data: WeddingData;
  language: LanguageCode;
  reducedMotion: boolean;
}

interface TimeRemaining {
  completed: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function calculateRemaining(targetIso: string, nowMs: number): TimeRemaining {
  const targetMs = new Date(targetIso).getTime();
  if (Number.isNaN(targetMs)) {
    return { completed: false, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  const diff = targetMs - nowMs;
  if (diff <= 0) {
    return { completed: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { completed: false, days, hours, minutes, seconds };
}

export const Countdown: React.FC<CountdownProps> = ({ data, language, reducedMotion }) => {
  const dict = getDictionary(language);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const remaining = calculateRemaining(data.ceremony.isoDateTime, nowMs);

  const boxes = [
    { label: dict.countdown.days, value: remaining.days },
    { label: dict.countdown.hours, value: remaining.hours },
    { label: dict.countdown.minutes, value: remaining.minutes },
    { label: dict.countdown.seconds, value: remaining.seconds },
  ];

  return (
    <section id="countdown" className="relative py-16 sm:py-20 px-4">
      <motion.div
        initial={reducedMotion ? undefined : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.7 }}
        className="max-w-3xl mx-auto text-center"
      >
        <p className="font-royal text-xs tracking-[0.26em] uppercase text-[#D4AF37]">
          {dict.countdown.kicker}
        </p>
        <h2 className="mt-2 font-display text-2xl sm:text-4xl text-gold-gradient">
          {dict.countdown.title}
        </h2>
        <p className="mt-2 text-xs sm:text-sm text-[#F6ECD9]/80 font-indic">
          {pickLocalized(data.ceremony.dayName, language)} • {data.ceremony.displayDate} •{' '}
          {data.ceremony.muhurthamTime}
        </p>
        <p className="mt-1 text-xs text-[#D4AF37]/85 font-indic">
          {pickLocalized(data.ceremony.hinduTithi, language)}
        </p>

        <RoyalSectionDivider className="my-4" />

        {remaining.completed ? (
          <div className="mt-6 rounded-2xl bg-[#3B080D]/90 p-8 royal-frame flex flex-col items-center">
            <BrassDiya className="w-16 h-16 mb-3" />
            <h3 className="font-display text-2xl sm:text-3xl text-gold-gradient">
              {dict.countdown.celebrationTitle}
            </h3>
            <p className="mt-2 font-serif-editorial text-base sm:text-lg text-[#F6ECD9]/90 max-w-lg">
              {dict.countdown.celebrationSubtitle}
            </p>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-5">
            {boxes.map((box) => (
              <div
                key={box.label}
                className="relative rounded-2xl bg-gradient-to-b from-[#4E0B12] to-[#2B0609] border border-[#D4AF37]/50 px-3 py-5 sm:py-7 shadow-[0_14px_35px_rgba(0,0,0,0.45)]"
              >
                <div className="font-display text-3xl sm:text-5xl font-bold text-gold-gradient tabular-nums">
                  {String(box.value).padStart(2, '0')}
                </div>
                <div className="mt-2 font-royal text-[11px] sm:text-xs tracking-[0.2em] uppercase text-[#F6ECD9]/80">
                  {box.label}
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </section>
  );
};
