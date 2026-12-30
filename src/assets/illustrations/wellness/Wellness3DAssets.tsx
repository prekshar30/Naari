import React from 'react';
import { motion } from 'framer-motion';

interface AssetProps {
  className?: string;
  size?: number;
  interactive?: boolean;
}

/**
 * 3D Cycle Harmony Illustration: Depicts the 4 phases of female physiology
 * (Menstrual, Follicular, Ovulatory, Luteal) in a continuous cyclical ribbon.
 */
export const CycleHarmony3D: React.FC<AssetProps> = ({
  className = '',
  size = 220,
  interactive = true,
}) => {
  return (
    <motion.div
      className={`relative inline-block select-none ${className}`}
      style={{ width: size, height: size }}
      whileHover={interactive ? { scale: 1.05 } : undefined}
      transition={{ type: 'spring', stiffness: 280, damping: 20 }}
    >
      <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-purple-300/30 via-pink-200/40 to-amber-200/30 blur-2xl -z-10" />

      <svg viewBox="0 0 220 220" className="w-full h-full drop-shadow-[0_12px_28px_rgba(168,85,247,0.25)]">
        <defs>
          <linearGradient id="cycleRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F43F5E" />    {/* Menstrual Crimson-Rose */}
            <stop offset="30%" stopColor="#A855F7" />   {/* Follicular Lavender */}
            <stop offset="65%" stopColor="#FBBF24" />   {/* Ovulation Golden Glow */}
            <stop offset="100%" stopColor="#EC4899" />  {/* Luteal Blush */}
          </linearGradient>

          <radialGradient id="harmonyCore" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="40%" stopColor="#F3E8FF" />
            <stop offset="85%" stopColor="#E9D5FF" />
            <stop offset="100%" stopColor="#C084FC" />
          </radialGradient>

          <filter id="ringGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="4" stdDeviation="5" floodColor="#9333EA" floodOpacity="0.3" />
          </filter>
        </defs>

        {/* Outer 3D Torus / Cycle Ring */}
        <circle
          cx="110"
          cy="110"
          r="78"
          stroke="url(#cycleRingGrad)"
          strokeWidth="16"
          strokeLinecap="round"
          fill="none"
          filter="url(#ringGlow)"
        />

        {/* Phase Markers along the orbit */}
        {/* Phase 1: Menstrual (Top) */}
        <circle cx="110" cy="32" r="8" fill="#F43F5E" />
        <circle cx="108" cy="30" r="2.5" fill="#FFFFFF" opacity="0.8" />

        {/* Phase 2: Follicular (Right) */}
        <circle cx="188" cy="110" r="8" fill="#A855F7" />
        <circle cx="186" cy="108" r="2.5" fill="#FFFFFF" opacity="0.8" />

        {/* Phase 3: Ovulatory (Bottom) */}
        <circle cx="110" cy="188" r="9" fill="#FBBF24" />
        <circle cx="108" cy="186" r="3" fill="#FFFFFF" opacity="0.9" />

        {/* Phase 4: Luteal (Left) */}
        <circle cx="32" cy="110" r="8" fill="#EC4899" />
        <circle cx="30" cy="108" r="2.5" fill="#FFFFFF" opacity="0.8" />

        {/* Internal Vitality Core Sphere */}
        <circle cx="110" cy="110" r="42" fill="url(#harmonyCore)" opacity="0.95" />
        <circle cx="100" cy="98" r="14" fill="#FFFFFF" opacity="0.5" />

        {/* Elegant Rhythm Waveform in Center */}
        <path
          d="M85 110 Q98 90 110 110 T135 110"
          stroke="#7E22CE"
          strokeWidth="3.5"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="110" cy="110" r="3" fill="#F59E0B" />
      </svg>
    </motion.div>
  );
};

/**
 * 3D Hormonal Balance: Dual helix balance scale symbolizing Estrogen & Progesterone homeostasis.
 */
export const HormonalBalance3D: React.FC<AssetProps> = ({
  className = '',
  size = 200,
  interactive = true,
}) => {
  return (
    <motion.div
      className={`relative inline-block select-none ${className}`}
      style={{ width: size, height: size }}
      whileHover={interactive ? { scale: 1.05, rotate: -2 } : undefined}
      transition={{ type: 'spring', stiffness: 280, damping: 20 }}
    >
      <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-[0_10px_24px_rgba(236,72,153,0.22)]">
        <defs>
          <linearGradient id="estrogenGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#C084FC" />
            <stop offset="100%" stopColor="#818CF8" />
          </linearGradient>

          <linearGradient id="progesteroneGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F472B6" />
            <stop offset="100%" stopColor="#FB7185" />
          </linearGradient>
        </defs>

        {/* Glowing Horizon Pedestal */}
        <ellipse cx="100" cy="170" rx="60" ry="12" fill="#E9D5FF" opacity="0.5" />

        {/* Balance Fulcrum / Axis */}
        <path d="M100 170 L100 70" stroke="#9333EA" strokeWidth="4" strokeLinecap="round" />
        <circle cx="100" cy="70" r="8" fill="#FBBF24" />

        {/* Dynamic Curved Balance Beam */}
        <path d="M40 78 Q100 62 160 78" stroke="#7E22CE" strokeWidth="4.5" strokeLinecap="round" fill="none" />

        {/* Left Vessel: Estrogen (E2) */}
        <g transform="translate(40, 78)">
          <line x1="0" y1="0" x2="0" y2="25" stroke="#C084FC" strokeWidth="2" />
          <circle cx="0" cy="38" r="18" fill="url(#estrogenGrad)" />
          <circle cx="-5" cy="33" r="5" fill="#FFFFFF" opacity="0.6" />
          <text x="0" y="42" fill="#FFFFFF" fontSize="10" fontWeight="bold" textAnchor="middle">E2</text>
        </g>

        {/* Right Vessel: Progesterone (P4) */}
        <g transform="translate(160, 78)">
          <line x1="0" y1="0" x2="0" y2="25" stroke="#F472B6" strokeWidth="2" />
          <circle cx="0" cy="38" r="18" fill="url(#progesteroneGrad)" />
          <circle cx="-5" cy="33" r="5" fill="#FFFFFF" opacity="0.6" />
          <text x="0" y="42" fill="#FFFFFF" fontSize="10" fontWeight="bold" textAnchor="middle">P4</text>
        </g>
      </svg>
    </motion.div>
  );
};

/**
 * 3D PCOS Remission & Metabolic Balance:
 * Represents insulin sensitivity, ovarian follicle calmness, and anti-inflammatory balance.
 */
export const PCOSRemission3D: React.FC<AssetProps> = ({
  className = '',
  size = 200,
  interactive = true,
}) => {
  return (
    <motion.div
      className={`relative inline-block select-none ${className}`}
      style={{ width: size, height: size }}
      whileHover={interactive ? { scale: 1.05 } : undefined}
      transition={{ type: 'spring', stiffness: 280, damping: 20 }}
    >
      <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-[0_10px_24px_rgba(245,158,11,0.25)]">
        <defs>
          <linearGradient id="metabolicGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FBBF24" />
            <stop offset="60%" stopColor="#F472B6" />
            <stop offset="100%" stopColor="#A855F7" />
          </linearGradient>
        </defs>

        {/* Calming Ovarian Shield */}
        <ellipse cx="100" cy="100" rx="70" ry="55" fill="none" stroke="url(#metabolicGrad)" strokeWidth="4" />
        <ellipse cx="100" cy="100" rx="55" ry="42" fill="#FDF2F8" opacity="0.65" />

        {/* Protected Healthy Follicle Clusters */}
        <circle cx="75" cy="88" r="10" fill="#FDE047" opacity="0.85" />
        <circle cx="125" cy="92" r="11" fill="#F472B6" opacity="0.85" />
        <circle cx="100" cy="115" r="9" fill="#A78BFA" opacity="0.85" />

        {/* Central Calming Spark */}
        <circle cx="100" cy="95" r="4" fill="#FFFFFF" />
        <path d="M100 82 L100 108 M87 95 L113 95" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </motion.div>
  );
};

/**
 * 3D Vagus Nerve & Somatic Reset: Concentric breathing halos for sleep and stress relief.
 */
export const VagusNerveReset3D: React.FC<AssetProps> = ({
  className = '',
  size = 180,
  interactive = true,
}) => {
  return (
    <motion.div
      className={`relative inline-block select-none ${className}`}
      style={{ width: size, height: size }}
      whileHover={interactive ? { scale: 1.05 } : undefined}
    >
      <svg viewBox="0 0 180 180" className="w-full h-full drop-shadow-[0_8px_20px_rgba(99,102,241,0.25)]">
        <defs>
          <radialGradient id="vagusGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#818CF8" />
            <stop offset="60%" stopColor="#C084FC" />
            <stop offset="100%" stopColor="#E0E7FF" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Pulsing Concentric Halos */}
        <circle cx="90" cy="90" r="75" stroke="#818CF8" strokeWidth="1.5" strokeDasharray="6 4" opacity="0.4" />
        <circle cx="90" cy="90" r="58" stroke="#A78BFA" strokeWidth="2" opacity="0.6" />
        <circle cx="90" cy="90" r="40" stroke="#C084FC" strokeWidth="2.5" opacity="0.8" />
        
        {/* Somatic Core Glow */}
        <circle cx="90" cy="90" r="24" fill="url(#vagusGlow)" />
        <circle cx="90" cy="90" r="8" fill="#FFFFFF" />
      </svg>
    </motion.div>
  );
};
