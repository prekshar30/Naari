import React from 'react';
import { motion } from 'framer-motion';

interface Naari3DLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showWordmark?: boolean;
  animated?: boolean;
  className?: string;
  variant?: 'light' | 'dark' | 'glass';
}

export const Naari3DLogo: React.FC<Naari3DLogoProps> = ({
  size = 'md',
  showWordmark = true,
  animated = true,
  className = '',
  variant = 'light',
}) => {
  const sizeMap = {
    sm: { icon: 34, font: 'text-xl', sub: 'text-[9px]' },
    md: { icon: 46, font: 'text-2xl', sub: 'text-[10px]' },
    lg: { icon: 64, font: 'text-3xl', sub: 'text-xs' },
    xl: { icon: 96, font: 'text-5xl', sub: 'text-sm' },
  };

  const current = sizeMap[size];

  const bloomVariants = {
    animate: {
      rotate: [0, 360],
      transition: {
        duration: 32,
        repeat: Infinity,
        ease: 'linear' as const,
      },
    },
  };

  const pulseVariants = {
    animate: {
      scale: [1, 1.05, 1],
      opacity: [0.9, 1, 0.9],
      transition: {
        duration: 4,
        repeat: Infinity,
        ease: 'easeInOut' as const,
      },
    },
  };

  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      {/* 3D Bloom Mark */}
      <div
        className="relative flex items-center justify-center"
        style={{ width: current.icon, height: current.icon }}
      >
        {/* Ambient Soft Glow Backing */}
        <div
          className="absolute inset-0 rounded-full bg-gradient-to-tr from-purple-400/40 via-pink-400/30 to-amber-200/40 blur-md pointer-events-none transform -translate-y-0.5"
          style={{ width: current.icon * 1.1, height: current.icon * 1.1 }}
        />

        {/* 3D Multi-Layered SVG Bloom */}
        <motion.svg
          viewBox="0 0 100 100"
          className="w-full h-full relative z-10 drop-shadow-[0_8px_16px_rgba(139,92,246,0.25)]"
          variants={animated ? pulseVariants : undefined}
          animate={animated ? 'animate' : undefined}
        >
          <defs>
            {/* Lavender-Pink Gradient */}
            <linearGradient id="naariGradOuter" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#C084FC" />
              <stop offset="50%" stopColor="#E879F9" />
              <stop offset="100%" stopColor="#F472B6" />
            </linearGradient>

            {/* Inner Petal Gradient */}
            <linearGradient id="naariGradInner" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#F472B6" />
              <stop offset="60%" stopColor="#FB7185" />
              <stop offset="100%" stopColor="#FDE047" />
            </linearGradient>

            {/* Gold Vitality Core */}
            <radialGradient id="naariGradCore" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="45%" stopColor="#FBBF24" />
              <stop offset="85%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#D97706" />
            </radialGradient>

            {/* Glass Highlight Overlay */}
            <linearGradient id="naariGlassShine" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.75" />
              <stop offset="40%" stopColor="#FFFFFF" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>

            {/* 3D Drop Shadow Filter */}
            <filter id="naari3DDepth" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="3" stdDeviation="2.5" floodColor="#7C3AED" floodOpacity="0.35" />
            </filter>
          </defs>

          {/* Outer Rotating Petal Ring (8 Petals) */}
          <motion.g
            variants={animated ? bloomVariants : undefined}
            animate={animated ? 'animate' : undefined}
            style={{ transformOrigin: '50px 50px' }}
          >
            {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => (
              <g key={`outer-${i}`} transform={`rotate(${angle} 50 50)`}>
                <path
                  d="M50 12 C55 24 64 36 50 48 C36 36 45 24 50 12 Z"
                  fill="url(#naariGradOuter)"
                  opacity="0.9"
                  filter="url(#naari3DDepth)"
                />
                {/* Specular Edge Highlight for 3D realism */}
                <path
                  d="M50 13 C53 23 57 32 50 42"
                  stroke="url(#naariGlassShine)"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  fill="none"
                />
              </g>
            ))}
          </motion.g>

          {/* Middle Counter-Rotating Petal Layer (6 Petals) */}
          <motion.g
            animate={animated ? { rotate: [360, 0] } : undefined}
            transition={animated ? { duration: 24, repeat: Infinity, ease: 'linear' } : undefined}
            style={{ transformOrigin: '50px 50px' }}
          >
            {[0, 60, 120, 180, 240, 300].map((angle, i) => (
              <g key={`inner-${i}`} transform={`rotate(${angle} 50 50)`}>
                <path
                  d="M50 24 C54 33 60 41 50 49 C40 41 46 33 50 24 Z"
                  fill="url(#naariGradInner)"
                  opacity="0.95"
                />
                <circle cx="50" cy="30" r="1.5" fill="#FFFBEB" opacity="0.8" />
              </g>
            ))}
          </motion.g>

          {/* Center Luminous Vitality Nucleus (Clinical & Vitality Fusion) */}
          <circle cx="50" cy="50" r="11" fill="url(#naariGradCore)" filter="url(#naari3DDepth)" />
          <circle cx="47" cy="47" r="4" fill="#FFFFFF" opacity="0.6" />

          {/* Tiny crosshair / clinical dot in center */}
          <circle cx="50" cy="50" r="2.2" fill="#FFFFFF" />
        </motion.svg>
      </div>

      {/* Wordmark & Clinical Insight Tagline */}
      {showWordmark && (
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5 leading-none">
            <span
              className={`font-serif tracking-wider font-extrabold bg-gradient-to-r from-purple-800 via-fuchsia-700 to-pink-600 bg-clip-text text-transparent ${current.font}`}
              style={{ letterSpacing: '0.08em' }}
            >
              NAARI
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-pink-500 to-amber-400 animate-pulse" />
          </div>
          <span
            className={`font-sans tracking-widest uppercase font-semibold text-purple-700/75 mt-0.5 ${current.sub}`}
            style={{ letterSpacing: '0.14em' }}
          >
            Clinical Vitality
          </span>
        </div>
      )}
    </div>
  );
};
