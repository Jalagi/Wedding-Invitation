import React from 'react';

interface MeenakshiGopuramProps {
  className?: string;
  variant?: 'grand' | 'shrine';
}

interface TierSpec {
  width: number;
  height: number;
  primary: string;
  accent: string;
  niches: number;
}

const GRAND_TIERS: TierSpec[] = [
  { width: 320, height: 26, primary: '#7A141D', accent: '#D4AF37', niches: 7 },
  { width: 292, height: 24, primary: '#1A5E63', accent: '#F59E0B', niches: 7 },
  { width: 264, height: 23, primary: '#1E5638', accent: '#F3DC8A', niches: 5 },
  { width: 236, height: 22, primary: '#8F2D14', accent: '#D4AF37', niches: 5 },
  { width: 208, height: 20, primary: '#1F636B', accent: '#FBBF24', niches: 5 },
  { width: 180, height: 19, primary: '#6E131B', accent: '#F3DC8A', niches: 3 },
  { width: 152, height: 18, primary: '#225D3F', accent: '#D4AF37', niches: 3 },
];

const SHRINE_TIERS: TierSpec[] = [
  { width: 256, height: 22, primary: '#7A141D', accent: '#D4AF37', niches: 5 },
  { width: 224, height: 20, primary: '#1A5E63', accent: '#F59E0B', niches: 5 },
  { width: 192, height: 19, primary: '#1E5638', accent: '#F3DC8A', niches: 3 },
  { width: 160, height: 18, primary: '#8F2D14', accent: '#D4AF37', niches: 3 },
  { width: 128, height: 16, primary: '#1F636B', accent: '#FBBF24', niches: 3 },
];

export const MeenakshiGopuram: React.FC<MeenakshiGopuramProps> = ({
  className = 'w-72 sm:w-96 h-auto',
  variant = 'grand',
}) => {
  const tiers = variant === 'grand' ? GRAND_TIERS : SHRINE_TIERS;
  const cx = 200;
  const baseTopY = variant === 'grand' ? 248 : 210;
  const totalHeight = variant === 'grand' ? 320 : 282;
  const gradientId = variant === 'grand' ? 'gopuramGoldGrand' : 'gopuramGoldShrine';
  const auraId = variant === 'grand' ? 'gopuramAuraGrand' : 'gopuramAuraShrine';

  const tierLayouts = tiers.map((tier, idx) => {
    const cumulativeHeight = tiers
      .slice(0, idx + 1)
      .reduce((sum, item) => sum + item.height, 0);
    return { ...tier, y: baseTopY - cumulativeHeight };
  });

  const crownY = tierLayouts.length > 0 ? tierLayouts[tierLayouts.length - 1].y : baseTopY;
  const kalashCount = variant === 'grand' ? 7 : 5;
  const shikharaWidth = variant === 'grand' ? 124 : 102;

  return (
    <svg
      viewBox={`0 0 400 ${totalHeight}`}
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FCE9A6" />
          <stop offset="50%" stopColor="#D4AF37" />
          <stop offset="100%" stopColor="#8E6316" />
        </linearGradient>
        <radialGradient id={auraId} cx="50%" cy="48%" r="50%">
          <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.28" />
          <stop offset="65%" stopColor="#7A141D" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#2B0609" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Warm Temple Halo */}
      <ellipse cx={cx} cy={totalHeight * 0.45} rx="185" ry={totalHeight * 0.44} fill={`url(#${auraId})`} />

      {/* Barrel-Vaulted Shala Shikhara Crown */}
      <path
        d={`M${cx - shikharaWidth / 2} ${crownY}
           C${cx - shikharaWidth * 0.46} ${crownY - 34}, ${cx - shikharaWidth * 0.24} ${crownY - 46}, ${cx} ${crownY - 46}
           C${cx + shikharaWidth * 0.24} ${crownY - 46}, ${cx + shikharaWidth * 0.46} ${crownY - 34}, ${cx + shikharaWidth / 2} ${crownY} Z`}
        fill="#5B0E14"
        stroke={`url(#${gradientId})`}
        strokeWidth="2"
      />
      {/* Shikhara Kudu (Horseshoe Arch) Crest */}
      <path
        d={`M${cx - 20} ${crownY - 4} C${cx - 20} ${crownY - 26}, ${cx + 20} ${crownY - 26}, ${cx + 20} ${crownY - 4} Z`}
        fill="#1B3B2B"
        stroke="#F6E092"
        strokeWidth="1.2"
      />
      <circle cx={cx} cy={crownY - 14} r="4.5" fill={`url(#${gradientId})`} />

      {/* Golden Stupi Kalashams Across Roof Ridge */}
      {Array.from({ length: kalashCount }).map((_, idx) => {
        const span = shikharaWidth * 0.62;
        const kx = cx - span / 2 + (idx * span) / Math.max(1, kalashCount - 1);
        const topBase = crownY - 46;
        return (
          <g key={idx}>
            <rect x={kx - 2.5} y={topBase - 6} width="5" height="6" fill={`url(#${gradientId})`} />
            <circle cx={kx} cy={topBase - 9} r="3.2" fill="#FCE9A6" stroke="#9A711D" strokeWidth="0.7" />
            <path d={`M${kx} ${topBase - 19} L${kx + 2.4} ${topBase - 11} L${kx - 2.4} ${topBase - 11} Z`} fill={`url(#${gradientId})`} />
          </g>
        );
      })}

      {/* Polychrome Dravidian Tiers (Talas) with Kuta & Shala Shrines */}
      {tierLayouts.map((tier, tIdx) => {
        const left = cx - tier.width / 2;
        const right = cx + tier.width / 2;
        const nicheStep = tier.width / (tier.niches + 1);
        return (
          <g key={tIdx}>
            {/* Stepped Tier Cornice */}
            <rect
              x={left - 4}
              y={tier.y}
              width={tier.width + 8}
              height={4}
              rx="1.5"
              fill={`url(#${gradientId})`}
            />
            {/* Tier Main Body */}
            <rect
              x={left}
              y={tier.y + 4}
              width={tier.width}
              height={tier.height - 4}
              fill={tier.primary}
              stroke="#D4AF37"
              strokeWidth="0.9"
            />
            {/* Corner Kuta Pavilions */}
            <path
              d={`M${left - 3} ${tier.y + 4} L${left + 8} ${tier.y - 4} L${left + 16} ${tier.y + 4} Z`}
              fill={tier.accent}
              stroke="#2B0609"
              strokeWidth="0.6"
            />
            <path
              d={`M${right + 3} ${tier.y + 4} L${right - 8} ${tier.y - 4} L${right - 16} ${tier.y + 4} Z`}
              fill={tier.accent}
              stroke="#2B0609"
              strokeWidth="0.6"
            />
            {/* Sculpted Shrine Niches (Pancharas) */}
            {Array.from({ length: tier.niches }).map((__, nIdx) => {
              const nx = left + nicheStep * (nIdx + 1);
              const ny = tier.y + 6;
              const nh = Math.max(8, tier.height - 8);
              const isCenter = nIdx === Math.floor(tier.niches / 2);
              return (
                <g key={nIdx}>
                  <path
                    d={`M${nx - (isCenter ? 8 : 5)} ${ny + nh}
                       L${nx - (isCenter ? 8 : 5)} ${ny + 5}
                       Q${nx} ${ny - 3} ${nx + (isCenter ? 8 : 5)} ${ny + 5}
                       L${nx + (isCenter ? 8 : 5)} ${ny + nh} Z`}
                    fill={isCenter ? '#FDF3D7' : '#2C070B'}
                    stroke={tier.accent}
                    strokeWidth="0.85"
                  />
                  <circle
                    cx={nx}
                    cy={ny + nh * 0.52}
                    r={isCenter ? 2.5 : 1.7}
                    fill={isCenter ? '#C2410C' : tier.accent}
                  />
                </g>
              );
            })}
          </g>
        );
      })}

      {/* Adhishthana (Carved Granite & Gold Base) and Central Temple Gateway */}
      <g>
        <rect
          x={cx - (variant === 'grand' ? 174 : 140)}
          y={baseTopY}
          width={variant === 'grand' ? 348 : 280}
          height="54"
          rx="3"
          fill="#3A0A0F"
          stroke={`url(#${gradientId})`}
          strokeWidth="1.5"
        />
        {/* Decorative Pilasters */}
        {(variant === 'grand' ? [-148, -112, -76, 76, 112, 148] : [-114, -82, 82, 114]).map(
          (offset, i) => (
            <g key={i}>
              <rect
                x={cx + offset - 5}
                y={baseTopY + 6}
                width="10"
                height="42"
                fill="#5B1B14"
                stroke="#D4AF37"
                strokeWidth="0.8"
              />
              <rect x={cx + offset - 7} y={baseTopY + 4} width="14" height="4" fill="#D4AF37" />
              <rect x={cx + offset - 7} y={baseTopY + 46} width="14" height="4" fill="#D4AF37" />
            </g>
          )
        )}

        {/* Sacred Central Gateway Arch (Maha Dwara) */}
        <path
          d={`M${cx - 32} ${baseTopY + 54}
             L${cx - 32} ${baseTopY + 20}
             Q${cx} ${baseTopY + 2} ${cx + 32} ${baseTopY + 20}
             L${cx + 32} ${baseTopY + 54} Z`}
          fill="#1F0407"
          stroke={`url(#${gradientId})`}
          strokeWidth="2"
        />
        {/* Inner Warm Sanctum Light & Kalash Silhouette */}
        <circle cx={cx} cy={baseTopY + 34} r="13" fill="#F59E0B" opacity="0.22" />
        <path
          d={`M${cx - 6} ${baseTopY + 48} L${cx + 6} ${baseTopY + 48} L${cx + 4} ${baseTopY + 34} L${cx - 4} ${baseTopY + 34} Z`}
          fill={`url(#${gradientId})`}
        />
        <circle cx={cx} cy={baseTopY + 31} r="3.5" fill="#7C4A21" stroke="#FCE9A6" strokeWidth="0.6" />

        {/* Stepped Plinth */}
        <rect
          x={cx - (variant === 'grand' ? 186 : 150)}
          y={baseTopY + 54}
          width={variant === 'grand' ? 372 : 300}
          height="10"
          rx="2"
          fill={`url(#${gradientId})`}
        />
      </g>
    </svg>
  );
};
