import React from 'react';
import { motion } from 'framer-motion';

export const KolamMandala: React.FC<{ className?: string }> = ({ className = 'w-64 h-64' }) => (
  <svg viewBox="0 0 240 240" className={className} fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="kolamGold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#F9E8A8" />
        <stop offset="50%" stopColor="#D4AF37" />
        <stop offset="100%" stopColor="#9A711D" />
      </linearGradient>
    </defs>
    <circle cx="120" cy="120" r="112" stroke="url(#kolamGold)" strokeWidth="1" strokeDasharray="3 4" opacity="0.65" />
    <circle cx="120" cy="120" r="96" stroke="url(#kolamGold)" strokeWidth="1.2" opacity="0.8" />
    <circle cx="120" cy="120" r="64" stroke="url(#kolamGold)" strokeWidth="0.9" strokeDasharray="2 3" opacity="0.7" />
    {/* 12-petal sacred lotus geometry */}
    {Array.from({ length: 12 }).map((_, idx) => {
      const angle = idx * 30;
      return (
        <g key={idx} transform={`rotate(${angle} 120 120)`}>
          <path
            d="M120 22 C131 48 131 66 120 82 C109 66 109 48 120 22 Z"
            stroke="url(#kolamGold)"
            strokeWidth="1.1"
            fill="rgba(212, 175, 55, 0.08)"
          />
          <circle cx="120" cy="14" r="2.3" fill="#F3DC8A" />
        </g>
      );
    })}
    {/* Interlocking Muggu Star */}
    <rect
      x="68"
      y="68"
      width="104"
      height="104"
      rx="6"
      stroke="url(#kolamGold)"
      strokeWidth="1"
      opacity="0.7"
    />
    <rect
      x="68"
      y="68"
      width="104"
      height="104"
      rx="6"
      transform="rotate(45 120 120)"
      stroke="url(#kolamGold)"
      strokeWidth="1"
      opacity="0.7"
    />
    <circle cx="120" cy="120" r="26" stroke="url(#kolamGold)" strokeWidth="1.4" fill="rgba(91, 14, 20, 0.45)" />
    <circle cx="120" cy="120" r="8" fill="url(#kolamGold)" />
  </svg>
);

export const MangoLeafToranam: React.FC<{ className?: string }> = ({ className = 'w-full' }) => (
  <svg
    viewBox="0 0 1200 110"
    preserveAspectRatio="none"
    className={className}
    fill="none"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="leafGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#356B4B" />
        <stop offset="65%" stopColor="#1E462E" />
        <stop offset="100%" stopColor="#132F1E" />
      </linearGradient>
      <radialGradient id="marigoldGrad" cx="45%" cy="40%" r="55%">
        <stop offset="0%" stopColor="#FFD24C" />
        <stop offset="65%" stopColor="#F59E0B" />
        <stop offset="100%" stopColor="#B45309" />
      </radialGradient>
    </defs>

    {/* Braided Gold & Maroon Toranam Rope */}
    <path
      d="M0 10 Q150 32 300 12 T600 12 T900 12 T1200 10"
      stroke="#D4AF37"
      strokeWidth="4"
      fill="none"
    />
    <path
      d="M0 13 Q150 35 300 15 T600 15 T900 15 T1200 13"
      stroke="#7A141D"
      strokeWidth="1.5"
      strokeDasharray="6 6"
      fill="none"
    />

    {/* Alternating Mango Leaves, Marigold Blooms, and Jasmine Garlands */}
    {Array.from({ length: 24 }).map((_, i) => {
      const x = 25 + i * 50;
      const archOffset = Math.sin((i % 6) * (Math.PI / 5)) * 10;
      const topY = 14 + archOffset;
      return (
        <g key={i}>
          {/* Mango Leaf */}
          <path
            d={`M${x} ${topY} C${x + 14} ${topY + 24} ${x + 11} ${topY + 56} ${x} ${topY + 74} C${x - 11} ${topY + 56} ${x - 14} ${topY + 24} ${x} ${topY} Z`}
            fill="url(#leafGrad)"
            stroke="#D4AF37"
            strokeWidth="0.7"
          />
          <path
            d={`M${x} ${topY + 4} L${x} ${topY + 67}`}
            stroke="#599B72"
            strokeWidth="0.9"
            opacity="0.8"
          />
          {/* Marigold Flower every 2nd leaf */}
          {i % 2 === 0 && (
            <g transform={`translate(${x}, ${topY + 4})`}>
              <circle r="10" fill="url(#marigoldGrad)" stroke="#FDE68A" strokeWidth="0.7" />
              <circle r="5" fill="#EA580C" opacity="0.7" />
              <circle r="2" fill="#FEF08A" />
            </g>
          )}
          {/* Jasmine bud drop between leaves */}
          {i % 2 === 1 && (
            <g transform={`translate(${x + 25}, ${topY + 6})`}>
              <circle cy="6" r="3.2" fill="#FFFBEB" />
              <circle cy="13" r="2.8" fill="#FEF3C7" />
              <circle cy="19" r="2.2" fill="#D4AF37" />
            </g>
          )}
        </g>
      );
    })}
  </svg>
);

export const TempleBell: React.FC<{ className?: string; delay?: number }> = ({
  className = 'w-12 h-24',
  delay = 0,
}) => (
  <svg
    viewBox="0 0 64 128"
    className={`${className} animate-bell`}
    style={{ animationDelay: `${delay}s` }}
    fill="none"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="brassBell" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#9A6D1B" />
        <stop offset="35%" stopColor="#F5DC89" />
        <stop offset="65%" stopColor="#D4AF37" />
        <stop offset="100%" stopColor="#855A13" />
      </linearGradient>
    </defs>
    {/* Chain */}
    <line x1="32" y1="0" x2="32" y2="40" stroke="#D4AF37" strokeWidth="2.5" strokeDasharray="4 2" />
    <circle cx="32" cy="43" r="4" fill="url(#brassBell)" />
    {/* Crown / Kalash Handle */}
    <path d="M26 47 C26 42 38 42 38 47 L40 54 L24 54 Z" fill="url(#brassBell)" />
    {/* Bell Body */}
    <path
      d="M24 54 C18 66 15 80 10 92 L54 92 C49 80 46 66 40 54 Z"
      fill="url(#brassBell)"
      stroke="#FFF3C4"
      strokeWidth="0.6"
    />
    {/* Ornamental Bell Rings */}
    <path d="M18 76 Q32 80 46 76" stroke="#6E440C" strokeWidth="1.2" fill="none" />
    <ellipse cx="32" cy="92" rx="22" ry="4.5" fill="#9B6E1C" stroke="#F6E092" strokeWidth="0.8" />
    {/* Clapper */}
    <circle cx="32" cy="98" r="4.5" fill="#D4AF37" />
    {/* Hanging Jasmine & Marigold Accent */}
    <circle cx="32" cy="107" r="3" fill="#FFFBEB" />
    <circle cx="32" cy="115" r="4" fill="#F59E0B" />
  </svg>
);

export const BrassDiya: React.FC<{ className?: string }> = ({ className = 'w-16 h-16' }) => (
  <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
    <defs>
      <radialGradient id="diyaGlow" cx="50%" cy="35%" r="45%">
        <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.95" />
        <stop offset="45%" stopColor="#F59E0B" stopOpacity="0.38" />
        <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="flameGrad" x1="50%" y1="100%" x2="50%" y2="0%">
        <stop offset="0%" stopColor="#EA580C" />
        <stop offset="45%" stopColor="#FACC15" />
        <stop offset="100%" stopColor="#FFFBEB" />
      </linearGradient>
      <linearGradient id="brassLamp" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#F6DF8F" />
        <stop offset="50%" stopColor="#C99B2C" />
        <stop offset="100%" stopColor="#7C5210" />
      </linearGradient>
    </defs>

    {/* Warm Radial Halo */}
    <circle cx="40" cy="30" r="28" fill="url(#diyaGlow)" />

    {/* Animated Flame */}
    <g className="animate-diya">
      <path
        d="M40 12 C46 21 47 29 40 35 C33 29 34 21 40 12 Z"
        fill="url(#flameGrad)"
      />
      <path d="M40 20 C42.5 24.5 42.5 29 40 32.5 C37.5 29 37.5 24.5 40 20 Z" fill="#FFFBEB" />
    </g>

    {/* Brass Bowl */}
    <path
      d="M16 40 C20 53 28 57 40 57 C52 57 60 53 64 40 L52 44 L40 37 L28 44 Z"
      fill="url(#brassLamp)"
      stroke="#FEF3C7"
      strokeWidth="0.7"
    />
    <ellipse cx="40" cy="40" rx="22" ry="4.5" fill="#78350F" opacity="0.55" />
    {/* Stem & Pedestal */}
    <rect x="37" y="56" width="6" height="8" fill="url(#brassLamp)" />
    <path d="M27 68 L53 68 L49 64 L31 64 Z" fill="url(#brassLamp)" />
  </svg>
);

export const SacredKalash: React.FC<{ className?: string }> = ({ className = 'w-16 h-20' }) => (
  <svg viewBox="0 0 80 100" className={className} fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="kalashGold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#F9E79F" />
        <stop offset="50%" stopColor="#D4AF37" />
        <stop offset="100%" stopColor="#8A5E14" />
      </linearGradient>
    </defs>
    {/* Mango Leaves Crown */}
    <path d="M40 8 C35 16 32 24 36 32 L44 32 C48 24 45 16 40 8 Z" fill="#2D6A4F" stroke="#D4AF37" strokeWidth="0.6" />
    <path d="M22 14 C25 22 30 28 36 33 L32 37 C23 32 19 24 22 14 Z" fill="#1E4D36" stroke="#D4AF37" strokeWidth="0.6" />
    <path d="M58 14 C55 22 50 28 44 33 L48 37 C57 32 61 24 58 14 Z" fill="#1E4D36" stroke="#D4AF37" strokeWidth="0.6" />
    {/* Sacred Coconut */}
    <ellipse cx="40" cy="34" rx="11" ry="12" fill="#7C4A21" stroke="#D4AF37" strokeWidth="0.9" />
    <path d="M35 30 Q40 27 45 30" stroke="#A66E38" strokeWidth="1" fill="none" />
    {/* Brass Pot */}
    <path d="M26 42 L54 42 L50 48 C59 54 61 69 53 80 C49 85 31 85 27 80 C19 69 21 54 30 48 Z" fill="url(#kalashGold)" stroke="#FFF3C4" strokeWidth="0.8" />
    {/* Sacred Kumkum Tilak & Swastika Motif */}
    <circle cx="40" cy="61" r="4" fill="#88131D" />
    <circle cx="40" cy="61" r="1.4" fill="#FDE68A" />
    <path d="M29 53 Q40 57 51 53" stroke="#78350F" strokeWidth="1.1" fill="none" />
    {/* Base */}
    <path d="M29 84 L51 84 L55 90 L25 90 Z" fill="url(#kalashGold)" />
  </svg>
);

export const BananaLeafAccent: React.FC<{ className?: string; flip?: boolean }> = ({
  className = 'w-24 h-44',
  flip = false,
}) => (
  <svg
    viewBox="0 0 120 220"
    className={className}
    style={flip ? { transform: 'scaleX(-1)' } : undefined}
    fill="none"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="bananaLeaf" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#3B7A57" />
        <stop offset="60%" stopColor="#1E4D34" />
        <stop offset="100%" stopColor="#123120" />
      </linearGradient>
    </defs>
    <path
      d="M20 212 C12 150 20 68 84 12 C98 44 102 104 72 162 C56 190 36 204 20 212 Z"
      fill="url(#bananaLeaf)"
      stroke="#D4AF37"
      strokeWidth="0.9"
    />
    <path d="M22 208 Q52 110 82 18" stroke="#66B084" strokeWidth="1.4" fill="none" />
    {[45, 75, 105, 135, 165].map((y, idx) => (
      <path
        key={idx}
        d={`M${56 - idx * 5} ${y} Q${74 - idx * 3} ${y - 8} ${84 - idx * 4} ${y - 4}`}
        stroke="#4E966C"
        strokeWidth="0.7"
        opacity="0.7"
        fill="none"
      />
    ))}
  </svg>
);

export const RoyalSectionDivider: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`flex items-center justify-center gap-3 py-3 ${className}`} aria-hidden="true">
    <span className="h-[1px] w-14 sm:w-24 bg-gradient-to-r from-transparent to-[#D4AF37]/80" />
    <svg viewBox="0 0 64 28" className="w-16 h-7 shrink-0" fill="none">
      <path d="M32 3 C36 9 36 16 32 23 C28 16 28 9 32 3 Z" fill="#D4AF37" />
      <path d="M20 9 C25 11 28 15 30 22 C24 19 20 15 20 9 Z" fill="#F3DC8A" opacity="0.85" />
      <path d="M44 9 C39 11 36 15 34 22 C40 19 44 15 44 9 Z" fill="#F3DC8A" opacity="0.85" />
      <circle cx="11" cy="14" r="2.2" fill="#D4AF37" />
      <circle cx="53" cy="14" r="2.2" fill="#D4AF37" />
    </svg>
    <span className="h-[1px] w-14 sm:w-24 bg-gradient-to-l from-transparent to-[#D4AF37]/80" />
  </div>
);

interface PetalSpec {
  id: number;
  left: string;
  size: number;
  duration: number;
  delay: number;
  drift: number;
  isJasmine: boolean;
}

const PETALS: PetalSpec[] = Array.from({ length: 14 }).map((_, i) => ({
  id: i,
  left: `${(i * 7.3 + 4) % 96}%`,
  size: 10 + (i % 4) * 3,
  duration: 9 + (i % 5) * 2.2,
  delay: (i % 7) * 1.1,
  drift: i % 2 === 0 ? 28 : -28,
  isJasmine: i % 3 === 0,
}));

export const FloatingPetals: React.FC<{ enabled: boolean; reducedMotion: boolean }> = ({
  enabled,
  reducedMotion,
}) => {
  if (!enabled || reducedMotion) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden" aria-hidden="true">
      {PETALS.map((petal) => (
        <motion.div
          key={petal.id}
          initial={{ y: -40, x: 0, opacity: 0, rotate: 0 }}
          animate={{
            y: ['0vh', '105vh'],
            x: [0, petal.drift, -petal.drift * 0.6, 0],
            opacity: [0, 0.75, 0.75, 0],
            rotate: [0, 180, 360],
          }}
          transition={{
            duration: petal.duration,
            delay: petal.delay,
            repeat: Infinity,
            ease: 'linear',
          }}
          style={{ left: petal.left, position: 'absolute', top: -20 }}
        >
          <svg width={petal.size} height={petal.size} viewBox="0 0 24 24" fill="none">
            {petal.isJasmine ? (
              <path
                d="M12 2 C15 8 19 11 12 22 C5 11 9 8 12 2 Z"
                fill="#FFFDF5"
                stroke="#FDE68A"
                strokeWidth="0.7"
              />
            ) : (
              <path
                d="M12 2 C17 6 19 14 12 22 C5 14 7 6 12 2 Z"
                fill={petal.id % 2 === 0 ? '#F59E0B' : '#EA580C'}
                opacity="0.88"
              />
            )}
          </svg>
        </motion.div>
      ))}
    </div>
  );
};
