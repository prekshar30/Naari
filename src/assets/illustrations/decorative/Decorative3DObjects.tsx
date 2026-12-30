import React from 'react';
import { motion } from 'framer-motion';

interface AssetProps {
  className?: string;
  size?: number;
}

/**
 * 3D Floating Gem: Used for health credits, wellness rewards, and milestones.
 */
export const FloatingGem3D: React.FC<AssetProps> = ({
  className = '',
  size = 120,
}) => {
  return (
    <motion.div
      className={`relative inline-block select-none ${className}`}
      style={{ width: size, height: size }}
      animate={{
        y: [-4, 6, -4],
        rotate: [-3, 3, -3],
      }}
      transition={{
        duration: 4,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
    >
      <svg viewBox="0 0 120 120" className="w-full h-full drop-shadow-[0_10px_24px_rgba(236,72,153,0.35)]">
        <defs>
          <linearGradient id="gemFacetTop" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="50%" stopColor="#F472B6" />
            <stop offset="100%" stopColor="#C084FC" />
          </linearGradient>

          <linearGradient id="gemFacetSide1" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#E879F9" />
            <stop offset="100%" stopColor="#9333EA" />
          </linearGradient>

          <linearGradient id="gemFacetSide2" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FB7185" />
            <stop offset="100%" stopColor="#BE185D" />
          </linearGradient>
        </defs>

        {/* Top Table Facet */}
        <polygon points="40,30 80,30 100,55 60,65 20,55" fill="url(#gemFacetTop)" />

        {/* Lower Pavilion Facets */}
        <polygon points="20,55 60,65 60,105" fill="url(#gemFacetSide1)" />
        <polygon points="100,55 60,65 60,105" fill="url(#gemFacetSide2)" />

        {/* Highlight Sparks */}
        <circle cx="50" cy="45" r="3" fill="#FFFFFF" opacity="0.9" />
        <circle cx="85" cy="40" r="1.5" fill="#FFFFFF" opacity="0.8" />
      </svg>
    </motion.div>
  );
};

/**
 * 3D Glowing Orb: Atmospheric starlight orbs.
 */
export const GlowingOrb3D: React.FC<AssetProps & { color?: 'lavender' | 'pink' | 'yellow' }> = ({
  className = '',
  size = 100,
  color = 'lavender',
}) => {
  const colorMap = {
    lavender: { from: '#DDD6FE', to: '#8B5CF6' },
    pink: { from: '#FCE7F3', to: '#EC4899' },
    yellow: { from: '#FEF08A', to: '#F59E0B' },
  };

  const current = colorMap[color];

  return (
    <div className={`relative inline-block select-none pointer-events-none ${className}`} style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="w-full h-full">
        <defs>
          <radialGradient id={`orbGrad-${color}`} cx="35%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="40%" stopColor={current.from} />
            <stop offset="85%" stopColor={current.to} />
            <stop offset="100%" stopColor={current.to} stopOpacity="0.4" />
          </radialGradient>
        </defs>
        <circle cx="50" cy="50" r="42" fill={`url(#orbGrad-${color})`} filter="drop-shadow(0 8px 16px rgba(168,85,247,0.3))" />
        <circle cx="38" cy="38" r="8" fill="#FFFFFF" opacity="0.6" />
      </svg>
    </div>
  );
};

/**
 * 3D Cellular Nucleus: Symbolizing biological precision and DNA intelligence.
 */
export const CellularNucleus3D: React.FC<AssetProps> = ({
  className = '',
  size = 140,
}) => {
  return (
    <div className={`relative inline-block select-none ${className}`} style={{ width: size, height: size }}>
      <svg viewBox="0 0 140 140" className="w-full h-full drop-shadow-[0_8px_20px_rgba(139,92,246,0.22)]">
        <defs>
          <radialGradient id="nucleusGrad" cx="40%" cy="40%" r="60%">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="45%" stopColor="#F472B6" />
            <stop offset="85%" stopColor="#9333EA" />
            <stop offset="100%" stopColor="#6D28D9" />
          </radialGradient>
        </defs>

        {/* Cellular Membrane */}
        <circle cx="70" cy="70" r="56" fill="none" stroke="#C084FC" strokeWidth="2" strokeDasharray="6 4" opacity="0.6" />
        
        {/* Core Nucleus */}
        <circle cx="70" cy="70" r="42" fill="url(#nucleusGrad)" />

        {/* Genetic RNA/DNA strands */}
        <path
          d="M52 65 Q70 50 88 65 T60 80"
          stroke="#FFFFFF"
          strokeWidth="2.5"
          strokeLinecap="round"
          fill="none"
          opacity="0.8"
        />
        <circle cx="58" cy="62" r="3" fill="#FFFFFF" />
        <circle cx="82" cy="67" r="3" fill="#FEF08A" />
      </svg>
    </div>
  );
};
