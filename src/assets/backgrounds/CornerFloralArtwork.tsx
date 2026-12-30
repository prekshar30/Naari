import React from 'react';
import { motion } from 'framer-motion';

interface CornerFloralProps {
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  className?: string;
  size?: number;
  opacity?: number;
}

/**
 * 3D-styled Corner Floral Artwork:
 * Rich multi-layered botanical compositions (peonies, blooming lotus, cherry blossoms, and cascading petals)
 * positioned along page edges to give an opulent, dreamy sanctuary frame.
 */
export const CornerFloralArtwork: React.FC<CornerFloralProps> = ({
  position = 'top-left',
  className = '',
  size = 320,
  opacity = 0.85,
}) => {
  const getTransform = () => {
    switch (position) {
      case 'top-right':
        return 'scaleX(-1)';
      case 'bottom-left':
        return 'scaleY(-1)';
      case 'bottom-right':
        return 'scale(-1, -1)';
      default:
        return 'none';
    }
  };

  const getPositionClasses = () => {
    switch (position) {
      case 'top-left':
        return '-top-10 -left-10';
      case 'top-right':
        return '-top-10 -right-10';
      case 'bottom-left':
        return '-bottom-10 -left-10';
      case 'bottom-right':
        return '-bottom-10 -right-10';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity, scale: 1 }}
      transition={{ duration: 1.2, ease: 'easeOut' }}
      className={`fixed pointer-events-none select-none z-0 ${getPositionClasses()} ${className}`}
      style={{
        width: size,
        height: size,
        transform: getTransform(),
      }}
    >
      {/* Background Soft Diffused Glow */}
      <div className="absolute inset-0 rounded-full bg-gradient-to-br from-fuchsia-200/40 via-purple-200/30 to-amber-100/30 blur-3xl" />

      <svg
        viewBox="0 0 320 320"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-[0_16px_32px_rgba(168,85,247,0.18)]"
      >
        <defs>
          {/* Petal Gradients */}
          <linearGradient id="cornerPetalLavender" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E9D5FF" />
            <stop offset="45%" stopColor="#C084FC" />
            <stop offset="100%" stopColor="#A855F7" />
          </linearGradient>

          <linearGradient id="cornerPetalBlush" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFF1F2" />
            <stop offset="40%" stopColor="#FDA4AF" />
            <stop offset="100%" stopColor="#F472B6" />
          </linearGradient>

          <linearGradient id="cornerPetalGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FEF9C3" />
            <stop offset="50%" stopColor="#FDE047" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>

          <linearGradient id="cornerStem" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6EE7B7" />
            <stop offset="100%" stopColor="#10B981" />
          </linearGradient>

          <radialGradient id="cornerCore" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFBEB" />
            <stop offset="50%" stopColor="#FEF08A" />
            <stop offset="100%" stopColor="#F59E0B" />
          </radialGradient>

          <filter id="petalDepth" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="2" dy="5" stdDeviation="4" floodColor="#7E22CE" floodOpacity="0.22" />
          </filter>
        </defs>

        {/* 1. Curving Organic Vine / Branches */}
        <path
          d="M0 0 C40 60 70 120 120 140 C170 160 230 150 280 180"
          stroke="url(#cornerStem)"
          strokeWidth="4"
          strokeLinecap="round"
          opacity="0.75"
        />
        <path
          d="M0 40 C60 50 110 90 140 160 C160 210 210 240 260 260"
          stroke="url(#cornerStem)"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.6"
        />

        {/* 2. Soft Green Tender Leaves */}
        <g opacity="0.85">
          <path d="M70 70 C85 50 115 55 125 75 C105 85 85 85 70 70 Z" fill="#A7F3D0" />
          <path d="M125 130 C150 120 170 135 165 155 C145 155 135 145 125 130 Z" fill="#6EE7B7" />
          <path d="M150 180 C175 175 190 195 180 215 C160 210 155 195 150 180 Z" fill="#34D399" />
        </g>

        {/* 3. Primary Grand Blooming Flower (Corner Focal Bloom) */}
        <g transform="translate(65, 65)" filter="url(#petalDepth)">
          {/* Back Tier Petals */}
          {[0, 45, 90, 135, 180, 225, 270, 315].map((ang, i) => (
            <path
              key={`back-${i}`}
              d="M0 0 C-18 -35 -30 -60 0 -85 C30 -60 18 -35 0 0 Z"
              fill="url(#cornerPetalLavender)"
              transform={`rotate(${ang})`}
              opacity="0.9"
            />
          ))}

          {/* Mid Tier Petals */}
          {[22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5].map((ang, i) => (
            <path
              key={`mid-${i}`}
              d="M0 0 C-14 -25 -22 -48 0 -68 C22 -48 14 -25 0 0 Z"
              fill="url(#cornerPetalBlush)"
              transform={`rotate(${ang})`}
              opacity="0.95"
            />
          ))}

          {/* Inner Tier Petals */}
          {[0, 60, 120, 180, 240, 300].map((ang, i) => (
            <path
              key={`in-${i}`}
              d="M0 0 C-10 -18 -15 -35 0 -48 C15 -35 10 -18 0 0 Z"
              fill="url(#cornerPetalGold)"
              transform={`rotate(${ang})`}
              opacity="0.9"
            />
          ))}

          {/* Luminous Glowing Center Stamen */}
          <circle cx="0" cy="0" r="16" fill="url(#cornerCore)" />
          <circle cx="-3" cy="-3" r="5" fill="#FFFFFF" opacity="0.8" />
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(a => (
            <circle
              key={a}
              cx={Math.cos((a * Math.PI) / 180) * 11}
              cy={Math.sin((a * Math.PI) / 180) * 11}
              r="2"
              fill="#F59E0B"
            />
          ))}
        </g>

        {/* 4. Secondary Floral Bud (Outward Spray) */}
        <g transform="translate(190, 130)" filter="url(#petalDepth)">
          {[0, 72, 144, 216, 288].map((ang, i) => (
            <path
              key={`bud1-${i}`}
              d="M0 0 C-10 -18 -16 -35 0 -50 C16 -35 10 -18 0 0 Z"
              fill="url(#cornerPetalBlush)"
              transform={`rotate(${ang + 15})`}
              opacity="0.9"
            />
          ))}
          <circle cx="0" cy="0" r="9" fill="url(#cornerCore)" />
        </g>

        {/* 5. Tertiary Delicate Blossom (Drifting Lower) */}
        <g transform="translate(130, 210)" filter="url(#petalDepth)">
          {[0, 60, 120, 180, 240, 300].map((ang, i) => (
            <path
              key={`bud2-${i}`}
              d="M0 0 C-8 -15 -12 -28 0 -38 C12 -28 8 -15 0 0 Z"
              fill="url(#cornerPetalLavender)"
              transform={`rotate(${ang + 35})`}
              opacity="0.85"
            />
          ))}
          <circle cx="0" cy="0" r="7" fill="url(#cornerCore)" />
        </g>

        {/* 6. Drifting Floating Petals Detaching into Air */}
        <g opacity="0.8">
          <path
            d="M220 70 C235 60 250 75 240 90 C225 90 215 80 220 70 Z"
            fill="url(#cornerPetalBlush)"
            transform="rotate(25 220 70)"
          />
          <path
            d="M270 120 C282 110 295 125 285 138 C272 138 265 128 270 120 Z"
            fill="url(#cornerPetalLavender)"
            transform="rotate(-15 270 120)"
          />
          <path
            d="M190 250 C205 240 218 255 208 268 C195 268 188 258 190 250 Z"
            fill="url(#cornerPetalBlush)"
            transform="rotate(40 190 250)"
          />
        </g>

        {/* 7. Luminous Stardust Sparkles */}
        <circle cx="95" cy="180" r="3" fill="#FEF08A" opacity="0.8" />
        <circle cx="240" cy="160" r="2.5" fill="#FEF08A" opacity="0.9" />
        <circle cx="150" cy="95" r="2" fill="#FFFFFF" opacity="0.9" />
        <circle cx="210" cy="210" r="2.5" fill="#FFFFFF" opacity="0.8" />
      </svg>
    </motion.div>
  );
};
