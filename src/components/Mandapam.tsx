import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { LanguageCode, WeddingData } from '../types/wedding';
import { getDictionary } from '../hooks/useTranslation';
import {
  BananaLeafAccent,
  BrassDiya,
  MangoLeafToranam,
  RoyalSectionDivider,
  SacredKalash,
} from './ornaments/RoyalOrnaments';
import { MeenakshiGopuram } from './ornaments/MeenakshiGopuram';

gsap.registerPlugin(ScrollTrigger);

interface MandapamProps {
  data: WeddingData;
  language: LanguageCode;
  reducedMotion: boolean;
}

export const Mandapam: React.FC<MandapamProps> = ({ data, language, reducedMotion }) => {
  const dict = getDictionary(language);
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.mandapam-gopuram-reveal', {
        y: 40,
        opacity: 0,
        scale: 0.94,
        duration: 1.05,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 82%',
          once: true,
        },
      });

      gsap.to('.mandapam-gopuram-parallax', {
        y: -16,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      });

      gsap.from('.mandapam-canopy', {
        y: -45,
        opacity: 0,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 78%',
          once: true,
        },
      });

      gsap.from('.mandapam-pillar', {
        scaleY: 0.72,
        opacity: 0,
        transformOrigin: 'bottom center',
        stagger: 0.14,
        duration: 0.9,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 72%',
          once: true,
        },
      });

      gsap.from('.mandapam-stage-center', {
        scale: 0.92,
        opacity: 0,
        duration: 1,
        delay: 0.2,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 70%',
          once: true,
        },
      });

      gsap.to('.mandapam-garland-parallax', {
        y: -18,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="mandapam"
      className="relative py-16 sm:py-24 px-3 sm:px-6 overflow-hidden"
    >
      <div className="max-w-4xl mx-auto text-center">
        <p className="font-royal text-xs tracking-[0.26em] uppercase text-[#D4AF37]">
          {dict.mandapam.kicker}
        </p>
        <h2 className="mt-2 font-display text-2xl sm:text-4xl text-gold-gradient">
          {dict.mandapam.title}
        </h2>
        <RoyalSectionDivider />
        <p className="mt-2 font-serif-editorial italic text-base sm:text-lg text-[#F6ECD9]/85 max-w-2xl mx-auto">
          {dict.mandapam.subtitle}
        </p>

        {/* Madurai Meenakshi Temple Style Rajagopuram Gateway */}
        <div className="mandapam-gopuram-reveal mt-8 flex justify-center pointer-events-none select-none">
          <div className="mandapam-gopuram-parallax -mb-4 sm:-mb-6">
            <MeenakshiGopuram
              variant="grand"
              className="w-60 sm:w-80 md:w-96 h-auto drop-shadow-[0_18px_36px_rgba(0,0,0,0.65)]"
            />
          </div>
        </div>

        {/* Architectural Kalyana Mandapam Scene */}
        <div className="relative z-10 mx-auto max-w-3xl rounded-3xl bg-gradient-to-b from-[#3E080E] via-[#2F060A] to-[#210406] border-2 border-[#D4AF37]/60 shadow-[0_30px_80px_rgba(0,0,0,0.65)] overflow-hidden pt-4 pb-6 px-2 sm:px-6">
          {/* Top Temple Arch & Mango Leaf Canopy */}
          <div className="mandapam-canopy relative z-20">
            <svg
              viewBox="0 0 900 130"
              className="w-full h-auto"
              fill="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="templeCrown" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#9E731D" />
                  <stop offset="50%" stopColor="#F4DC8B" />
                  <stop offset="100%" stopColor="#9E731D" />
                </linearGradient>
                <linearGradient id="drapeMaroon" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#8E1924" />
                  <stop offset="100%" stopColor="#4A090F" />
                </linearGradient>
              </defs>
              {/* Gopuram Kalash Crown */}
              <path
                d="M450 6 L472 34 L690 42 L745 64 L155 64 L210 42 L428 34 Z"
                fill="url(#drapeMaroon)"
                stroke="url(#templeCrown)"
                strokeWidth="2"
              />
              {/* Scalloped Velvet Curtains */}
              <path
                d="M70 64 Q155 112 245 64 Q345 118 450 64 Q555 118 655 64 Q745 112 830 64 L830 46 L70 46 Z"
                fill="url(#drapeMaroon)"
                stroke="url(#templeCrown)"
                strokeWidth="1.5"
              />
              {/* Floral Garlands Swags */}
              {[155, 345, 555, 745].map((cx, idx) => (
                <g key={idx} className="mandapam-garland-parallax">
                  <path
                    d={`M${cx - 85} 64 Q${cx} 118 ${cx + 85} 64`}
                    stroke="#F59E0B"
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeDasharray="2 10"
                    fill="none"
                  />
                  <path
                    d={`M${cx - 85} 67 Q${cx} 121 ${cx + 85} 67`}
                    stroke="#FFFBEB"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeDasharray="1 11"
                    fill="none"
                  />
                </g>
              ))}
              {/* Top Kalash Crest */}
              <circle cx="450" cy="24" r="10" fill="url(#templeCrown)" />
              <path d="M450 8 L455 18 L445 18 Z" fill="#FDE68A" />
            </svg>

            <div className="-mt-3 sm:-mt-5">
              <MangoLeafToranam className="w-full h-11 sm:h-14" />
            </div>
          </div>

          {/* Main Mandapam Stage with Carved Pillars & Banana Leaves */}
          <div className="relative z-10 mt-2 flex items-stretch justify-between gap-2 sm:gap-4 px-1 sm:px-4">
            {/* Left Carved Wooden Pillar */}
            <div className="mandapam-pillar relative flex flex-col items-center w-10 sm:w-16 shrink-0">
              <svg viewBox="0 0 80 340" className="w-full h-64 sm:h-80" fill="none" aria-hidden="true">
                <defs>
                  <linearGradient id="woodPillar" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#3D1D0D" />
                    <stop offset="35%" stopColor="#7C3F1E" />
                    <stop offset="65%" stopColor="#5B2B12" />
                    <stop offset="100%" stopColor="#2C1307" />
                  </linearGradient>
                </defs>
                <rect x="8" y="8" width="64" height="22" rx="4" fill="#D4AF37" />
                <rect x="18" y="30" width="44" height="270" fill="url(#woodPillar)" stroke="#D4AF37" strokeWidth="1" />
                {/* Brass Floral Rings & Jasmine Garland */}
                {[75, 145, 215, 265].map((y, idx) => (
                  <g key={idx}>
                    <rect x="14" y={y} width="52" height="10" rx="3" fill="#D4AF37" />
                    <circle cx="28" cy={y + 18} r="4.5" fill="#F59E0B" />
                    <circle cx="40" cy={y + 22} r="3.5" fill="#FFFBEB" />
                    <circle cx="52" cy={y + 18} r="4.5" fill="#F59E0B" />
                  </g>
                ))}
                <rect x="6" y="300" width="68" height="32" rx="4" fill="#9A711D" stroke="#F6E092" strokeWidth="1" />
              </svg>
              <BananaLeafAccent className="hidden sm:block absolute -left-8 bottom-0 w-20 h-36 opacity-90" />
            </div>

            {/* Center Wedding Stage */}
            <div className="mandapam-stage-center flex-1 flex flex-col items-center justify-between py-4 px-2 sm:px-6 rounded-2xl bg-gradient-to-b from-[#4C0B12]/70 to-[#290508]/90 border border-[#D4AF37]/40">
              {/* Vertical Marigold & Jasmine Floral Garlands */}
              <div className="flex w-full justify-between px-2 sm:px-8 -mt-4 mb-2" aria-hidden="true">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="flex flex-col items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#F59E0B]" />
                    <span className="w-2 h-2 rounded-full bg-[#FFFBEB]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#EA580C]" />
                    <span className="w-2 h-2 rounded-full bg-[#FFFBEB]" />
                  </div>
                ))}
              </div>

              <SacredKalash className="w-16 h-20 sm:w-20 sm:h-24" />

              <div className="my-3 text-center">
                <p className="font-royal text-[11px] sm:text-xs tracking-[0.24em] uppercase text-[#D4AF37]">
                  Kalyana Vedika
                </p>
                <h3 className="mt-1 font-display text-2xl sm:text-4xl text-gold-gradient">
                  {data.bride.name} &amp; {data.groom.name}
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm text-[#F6ECD9]/90 font-serif-editorial">
                  {data.venue.name}
                </p>
                <p className="text-[11px] text-[#F3DC8A]/80 mt-0.5">
                  {data.ceremony.displayDate} • {data.ceremony.muhurthamTime}
                </p>
              </div>

              {/* Brass Diyas & Elevated Wedding Stage Platform */}
              <div className="w-full pt-2">
                <div className="flex items-end justify-center gap-6 sm:gap-12">
                  <BrassDiya className="w-12 h-12 sm:w-14 sm:h-14" />
                  <div className="hidden sm:flex items-center gap-2 pb-2">
                    <span className="w-3 h-3 rounded-full bg-[#F59E0B]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FFFBEB]" />
                    <span className="w-3 h-3 rounded-full bg-[#F59E0B]" />
                  </div>
                  <BrassDiya className="w-12 h-12 sm:w-14 sm:h-14" />
                </div>
                <div className="h-4 w-full rounded-t-xl bg-gradient-to-r from-[#8A5E14] via-[#E8C872] to-[#8A5E14] border-t border-[#FFF3C4]/60 shadow-lg" />
                <div className="h-3 w-full bg-[#5B0E14] border-t border-[#D4AF37]/50" />
              </div>
            </div>

            {/* Right Carved Wooden Pillar */}
            <div className="mandapam-pillar relative flex flex-col items-center w-10 sm:w-16 shrink-0">
              <svg viewBox="0 0 80 340" className="w-full h-64 sm:h-80" fill="none" aria-hidden="true">
                <rect x="8" y="8" width="64" height="22" rx="4" fill="#D4AF37" />
                <rect x="18" y="30" width="44" height="270" fill="url(#woodPillar)" stroke="#D4AF37" strokeWidth="1" />
                {[75, 145, 215, 265].map((y, idx) => (
                  <g key={idx}>
                    <rect x="14" y={y} width="52" height="10" rx="3" fill="#D4AF37" />
                    <circle cx="28" cy={y + 18} r="4.5" fill="#F59E0B" />
                    <circle cx="40" cy={y + 22} r="3.5" fill="#FFFBEB" />
                    <circle cx="52" cy={y + 18} r="4.5" fill="#F59E0B" />
                  </g>
                ))}
                <rect x="6" y="300" width="68" height="32" rx="4" fill="#9A711D" stroke="#F6E092" strokeWidth="1" />
              </svg>
              <BananaLeafAccent flip className="hidden sm:block absolute -right-8 bottom-0 w-20 h-36 opacity-90" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
