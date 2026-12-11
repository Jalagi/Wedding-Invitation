import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, CalendarHeart } from 'lucide-react';
import type { LanguageCode, WeddingData } from '../types/wedding';
import { getDictionary } from '../hooks/useTranslation';
import { KolamMandala, RoyalSectionDivider } from './ornaments/RoyalOrnaments';

interface ScratchRevealProps {
  data: WeddingData;
  language: LanguageCode;
  reducedMotion: boolean;
}

interface SparkleParticle {
  id: number;
  x: number;
  y: number;
  size: number;
}

export const ScratchReveal: React.FC<ScratchRevealProps> = ({ data, language, reducedMotion }) => {
  const dict = getDictionary(language);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const strokeCountRef = useRef(0);

  const [isRevealed, setIsRevealed] = useState(false);
  const [scratchPct, setScratchPct] = useState(0);
  const [sparkles, setSparkles] = useState<SparkleParticle[]>([]);

  const paintGoldFoil = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const rect = container.getBoundingClientRect();
    const width = Math.max(280, Math.round(rect.width));
    const height = Math.max(240, Math.round(rect.height));

    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.globalCompositeOperation = 'source-over';

    // Brushed antique gold foil gradient
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#9E731D');
    grad.addColorStop(0.28, '#E6C66A');
    grad.addColorStop(0.5, '#C4962B');
    grad.addColorStop(0.75, '#F5DF96');
    grad.addColorStop(1, '#8D6214');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Subtle diagonal metallic sheen lines
    ctx.strokeStyle = 'rgba(255, 250, 224, 0.14)';
    ctx.lineWidth = 1;
    for (let i = -height; i < width + height; i += 10) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + height * 0.6, height);
      ctx.stroke();
    }

    // Inner ornamental frame
    ctx.strokeStyle = 'rgba(72, 10, 15, 0.55)';
    ctx.lineWidth = 2;
    ctx.strokeRect(12, 12, width - 24, height - 24);
    ctx.strokeStyle = 'rgba(255, 246, 209, 0.55)';
    ctx.lineWidth = 1;
    ctx.strokeRect(16, 16, width - 32, height - 32);

    // Scratch prompt text painted onto foil
    ctx.textAlign = 'center';
    ctx.fillStyle = '#3B070C';
    ctx.font = '600 15px "Cormorant Garamond", serif';
    ctx.fillText(dict.scratch.title, width / 2, height / 2 - 16);

    ctx.fillStyle = '#2A0508';
    ctx.font = '700 20px "Cinzel", serif';
    ctx.fillText(dict.scratch.subtitle, width / 2, height / 2 + 18);

    ctx.fillStyle = 'rgba(59, 7, 12, 0.78)';
    ctx.font = '500 12px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('✦   ✦   ✦', width / 2, height / 2 + 46);
  }, [dict.scratch.subtitle, dict.scratch.title]);

  useEffect(() => {
    if (!isRevealed) {
      paintGoldFoil();
    }
  }, [paintGoldFoil, isRevealed]);

  const computeScratchedRatio = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return 0;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return 0;

    const { width, height } = canvas;
    const data = ctx.getImageData(0, 0, width, height).data;
    let cleared = 0;
    const step = 16; // sample every 16th pixel for crisp 60fps performance
    let totalSampled = 0;

    for (let i = 3; i < data.length; i += 4 * step) {
      totalSampled += 1;
      if (data[i] < 128) cleared += 1;
    }

    return totalSampled > 0 ? cleared / totalSampled : 0;
  }, []);

  const scratchAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || isRevealed) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 42;

    ctx.beginPath();
    if (lastPointRef.current) {
      ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
      ctx.lineTo(x, y);
    } else {
      ctx.moveTo(x, y);
      ctx.lineTo(x + 0.1, y + 0.1);
    }
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();

    lastPointRef.current = { x, y };
    strokeCountRef.current += 1;

    if (!reducedMotion && strokeCountRef.current % 3 === 0) {
      const id = Date.now() + Math.random();
      setSparkles((prev) => [...prev.slice(-10), { id, x: clientX - rect.left, y: clientY - rect.top, size: 10 + (id % 8) }]);
      setTimeout(() => {
        setSparkles((prev) => prev.filter((s) => s.id !== id));
      }, 600);
    }

    if (strokeCountRef.current % 5 === 0) {
      const ratio = computeScratchedRatio();
      const pct = Math.min(100, Math.round(ratio * 100));
      setScratchPct(pct);
      if (ratio >= 0.65) {
        setIsRevealed(true);
        setScratchPct(100);
      }
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (isRevealed) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    lastPointRef.current = null;
    scratchAt(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || isRevealed) return;
    scratchAt(e.clientX, e.clientY);
  };

  const handlePointerUp = () => {
    isDrawingRef.current = false;
    lastPointRef.current = null;
    if (!isRevealed) {
      const ratio = computeScratchedRatio();
      setScratchPct(Math.min(100, Math.round(ratio * 100)));
      if (ratio >= 0.65) {
        setIsRevealed(true);
        setScratchPct(100);
      }
    }
  };

  return (
    <section
      id="scratch-reveal"
      className="relative py-16 sm:py-24 px-4 flex flex-col items-center justify-center"
    >
      <div className="max-w-xl w-full text-center">
        <p className="font-royal text-xs tracking-[0.26em] uppercase text-[#D4AF37]">
          {dict.scratch.kicker}
        </p>
        <h2 className="mt-2 font-display text-2xl sm:text-3xl text-gold-gradient">
          {dict.scratch.title}
        </h2>
        <RoyalSectionDivider />
        <p className="text-xs sm:text-sm text-[#F6ECD9]/75 mb-6">{dict.scratch.hint}</p>

        {/* Scratch Card Container */}
        <div
          ref={containerRef}
          className="relative mx-auto w-full max-w-md min-h-[260px] sm:min-h-[280px] rounded-2xl bg-ivory-card text-[#3B070C] p-6 sm:p-8 shadow-[0_24px_60px_rgba(0,0,0,0.55)] border-2 border-[#D4AF37] overflow-hidden select-none"
        >
          {/* Underlying Sacred Reveal Content */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-10">
            <KolamMandala className="w-60 h-60" />
          </div>

          <div className="relative z-10 flex h-full min-h-[210px] flex-col items-center justify-center text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#5B0E14]/10 border border-[#5B0E14]/20 px-3 py-1 text-[11px] font-semibold tracking-[0.16em] uppercase text-[#5B0E14]">
              <CalendarHeart className="w-3.5 h-3.5 text-[#9C7420]" />
              {dict.scratch.revealedBadge}
            </span>

            <h3 className="mt-4 font-display text-3xl sm:text-4xl font-bold text-[#5B0E14]">
              {data.bride.name}
            </h3>
            <span className="my-1 font-serif-editorial italic text-xl text-[#9C7420]">&amp;</span>
            <h3 className="font-display text-3xl sm:text-4xl font-bold text-[#5B0E14]">
              {data.groom.name}
            </h3>

            <div className="mt-4 rounded-xl border border-[#D4AF37]/60 bg-[#5B0E14] px-5 py-2 text-[#FDF8EE] shadow-md">
              <p className="font-royal text-sm sm:text-base font-semibold tracking-wider text-[#F3DC8A]">
                {data.ceremony.displayDate}
              </p>
              <p className="text-[11px] text-[#F6ECD9]/85 tracking-wide">
                {data.ceremony.muhurthamTime} • {data.venue.city}
              </p>
            </div>
          </div>

          {/* Interactive Gold Foil Canvas */}
          {!isRevealed && (
            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              style={{ touchAction: 'none' }}
              className="absolute inset-0 z-20 w-full h-full cursor-crosshair rounded-2xl"
              aria-label="Scratch off gold foil to reveal bride, groom, and wedding date"
            />
          )}

          {/* Sparkle Particles */}
          {sparkles.map((sp) => (
            <motion.div
              key={sp.id}
              initial={{ opacity: 1, scale: 0.5 }}
              animate={{ opacity: 0, scale: 1.5, y: -12 }}
              transition={{ duration: 0.55 }}
              style={{ left: sp.x, top: sp.y }}
              className="pointer-events-none absolute z-30 text-[#FFFBEB]"
            >
              <Sparkles style={{ width: sp.size, height: sp.size }} />
            </motion.div>
          ))}
        </div>

        {/* Progress & Accessible Direct Reveal */}
        <div className="mt-4 flex flex-col items-center gap-2">
          {!isRevealed ? (
            <>
              <div className="h-1.5 w-48 rounded-full bg-[#3D080D] overflow-hidden border border-[#D4AF37]/30">
                <div
                  className="h-full bg-gradient-to-r from-[#D4AF37] to-[#F9E8A8] transition-all duration-150"
                  style={{ width: `${Math.min(100, Math.round((scratchPct / 65) * 100))}%` }}
                />
              </div>
              <button
                type="button"
                onClick={() => setIsRevealed(true)}
                className="mt-1 text-xs underline underline-offset-4 text-[#D4AF37]/85 hover:text-[#F3DC8A] cursor-pointer"
              >
                {dict.scratch.skipButton}
              </button>
            </>
          ) : (
            <motion.p
              initial={reducedMotion ? undefined : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F3DC8A]"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                {data.bride.name} &amp; {data.groom.name} — {data.ceremony.displayDate}
              </span>
            </motion.p>
          )}
        </div>
      </div>
    </section>
  );
};
