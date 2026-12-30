import React from 'react';
import { motion } from 'framer-motion';

interface FloralAssetProps {
  className?: string;
  size?: number;
  interactive?: boolean;
}

/**
 * 3D Blooming Lotus: Symbolic of feminine rebirth, vitality and cyclic renewal.
 */
export const BloomingLotus3D: React.FC<FloralAssetProps> = ({
  className = '',
  size = 200,
  interactive = true,
}) => {
  return (
    <motion.div
      className={`relative inline-block select-none ${className}`}
      style={{ width: size, height: size }}
      whileHover={interactive ? { scale: 1.05, rotate: 2 } : undefined}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
    >
      {/* Background Soft Glow */}
      <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-fuchsia-300/30 via-pink-200/40 to-amber-100/30 blur-xl -z-10" />

      <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-[0_12px_24px_rgba(168,85,247,0.22)]">
        <defs>
          <linearGradient id="lotusPetalOuter" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#C084FC" />
            <stop offset="45%" stopColor="#E879F9" />
            <stop offset="100%" stopColor="#F472B6" />
          </linearGradient>

          <linearGradient id="lotusPetalInner" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#F472B6" />
            <stop offset="60%" stopColor="#FDA4AF" />
            <stop offset="100%" stopColor="#FEF08A" />
          </linearGradient>

          <radialGradient id="lotusCenterGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFBEB" />
            <stop offset="35%" stopColor="#FDE047" />
            <stop offset="75%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#D97706" />
          </radialGradient>

          <filter id="lotus3DShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="6" stdDeviation="4" floodColor="#7E22CE" floodOpacity="0.25" />
          </filter>
        </defs>

        {/* Base Lotus Floating Leaf Pad */}
        <g opacity="0.85">
          <ellipse cx="100" cy="165" rx="75" ry="18" fill="#A7F3D0" opacity="0.6" filter="url(#lotus3DShadow)" />
          <ellipse cx="100" cy="163" rx="65" ry="14" fill="#6EE7B7" opacity="0.5" />
        </g>

        {/* Outer Petals Layer */}
        <g filter="url(#lotus3DShadow)">
          {/* Left Wing */}
          <path
            d="M100 150 C50 150 25 110 40 85 C55 60 85 95 100 145 Z"
            fill="url(#lotusPetalOuter)"
            opacity="0.9"
          />
          {/* Right Wing */}
          <path
            d="M100 150 C150 150 175 110 160 85 C145 60 115 95 100 145 Z"
            fill="url(#lotusPetalOuter)"
            opacity="0.9"
          />
          {/* Back Tall Petals */}
          <path
            d="M100 150 C75 120 65 60 100 35 C135 60 125 120 100 150 Z"
            fill="url(#lotusPetalOuter)"
            opacity="0.95"
          />
        </g>

        {/* Mid Petals Layer */}
        <g>
          <path
            d="M100 148 C70 130 55 85 80 65 C95 50 105 100 100 148 Z"
            fill="url(#lotusPetalInner)"
            opacity="0.95"
          />
          <path
            d="M100 148 C130 130 145 85 120 65 C105 50 95 100 100 148 Z"
            fill="url(#lotusPetalInner)"
            opacity="0.95"
          />
          <path
            d="M100 148 C85 125 80 75 100 55 C120 75 115 125 100 148 Z"
            fill="url(#lotusPetalInner)"
          />
        </g>

        {/* Golden Stamens & Core Vitality Halo */}
        <circle cx="100" cy="125" r="14" fill="url(#lotusCenterGlow)" />
        <circle cx="97" cy="122" r="4.5" fill="#FFFFFF" opacity="0.75" />

        {/* Droplets of Nectar / Dew */}
        <circle cx="75" cy="100" r="2.5" fill="#FFFFFF" opacity="0.8" />
        <circle cx="128" cy="95" r="2" fill="#FFFFFF" opacity="0.8" />
        <circle cx="100" cy="80" r="3" fill="#FFFFFF" opacity="0.9" />
      </svg>
    </motion.div>
  );
};

/**
 * 3D Floral Stem & Buds: Symbolic of growth, fertility, and developmental stages.
 */
export const FloralStem3D: React.FC<FloralAssetProps> = ({
  className = '',
  size = 180,
  interactive = true,
}) => {
  return (
    <motion.div
      className={`relative inline-block select-none ${className}`}
      style={{ width: size, height: size }}
      whileHover={interactive ? { scale: 1.04, y: -4 } : undefined}
      transition={{ type: 'spring', stiffness: 280, damping: 22 }}
    >
      <svg viewBox="0 0 180 180" className="w-full h-full drop-shadow-[0_10px_20px_rgba(168,85,247,0.18)]">
        <defs>
          <linearGradient id="stemGrad" x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#34D399" />
            <stop offset="60%" stopColor="#6EE7B7" />
            <stop offset="100%" stopColor="#A7F3D0" />
          </linearGradient>

          <linearGradient id="budGrad" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#E879F9" />
            <stop offset="60%" stopColor="#F472B6" />
            <stop offset="100%" stopColor="#FEF08A" />
          </linearGradient>
        </defs>

        {/* Organic Curved Stem */}
        <path
          d="M60 170 C70 120 110 110 90 50 C80 30 110 20 115 15"
          stroke="url(#stemGrad)"
          strokeWidth="6"
          strokeLinecap="round"
          fill="none"
        />

        {/* Delicate Leaves */}
        <path
          d="M75 130 C50 125 40 100 55 90 C70 95 75 115 75 130 Z"
          fill="#6EE7B7"
          opacity="0.85"
        />
        <path
          d="M95 90 C120 85 135 65 125 55 C110 55 95 75 95 90 Z"
          fill="#34D399"
          opacity="0.85"
        />

        {/* Upper Blossoming Bud */}
        <g transform="translate(110, 15) rotate(15)">
          <path
            d="M0 0 C-12 -15 -8 -30 0 -40 C8 -30 12 -15 0 0 Z"
            fill="url(#budGrad)"
          />
          <circle cx="-1" cy="-22" r="3" fill="#FEF08A" />
          <circle cx="2" cy="-28" r="1.5" fill="#FFFFFF" />
        </g>

        {/* Side Bud */}
        <g transform="translate(65, 80) rotate(-25)">
          <path
            d="M0 0 C-8 -10 -6 -20 0 -26 C6 -20 8 -10 0 0 Z"
            fill="url(#budGrad)"
            opacity="0.9"
          />
        </g>
      </svg>
    </motion.div>
  );
};

/**
 * 3D Petal Cluster: Floating whimsical petals for cards, banners, and headers.
 */
export const PetalCluster3D: React.FC<FloralAssetProps> = ({
  className = '',
  size = 140,
}) => {
  return (
    <div className={`relative inline-block pointer-events-none select-none ${className}`} style={{ width: size, height: size }}>
      <svg viewBox="0 0 140 140" className="w-full h-full drop-shadow-[0_8px_16px_rgba(244,114,182,0.3)]">
        <defs>
          <linearGradient id="clusterGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E9D5FF" />
            <stop offset="50%" stopColor="#F472B6" />
            <stop offset="100%" stopColor="#FBBF24" />
          </linearGradient>
          <linearGradient id="clusterGrad2" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#DDD6FE" />
            <stop offset="70%" stopColor="#C084FC" />
            <stop offset="100%" stopColor="#FB7185" />
          </linearGradient>
        </defs>

        {/* Petal 1 */}
        <path
          d="M70 30 C85 20 95 45 80 60 C65 45 60 35 70 30 Z"
          fill="url(#clusterGrad1)"
          transform="rotate(20 70 40)"
        />

        {/* Petal 2 */}
        <path
          d="M100 70 C115 60 120 85 105 100 C90 85 90 75 100 70 Z"
          fill="url(#clusterGrad2)"
          transform="rotate(-30 100 80)"
        />

        {/* Petal 3 */}
        <path
          d="M40 85 C55 75 60 100 45 115 C30 100 30 90 40 85 Z"
          fill="url(#clusterGrad1)"
          transform="rotate(45 40 95)"
        />

        {/* Subtle luminous pollen orbs */}
        <circle cx="72" cy="78" r="3" fill="#FEF08A" opacity="0.9" />
        <circle cx="62" cy="68" r="2" fill="#FDE047" opacity="0.8" />
        <circle cx="85" cy="85" r="2.5" fill="#F472B6" opacity="0.75" />
      </svg>
    </div>
  );
};
