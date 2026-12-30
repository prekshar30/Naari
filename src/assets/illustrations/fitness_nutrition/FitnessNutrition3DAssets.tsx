import React from 'react';
import { motion } from 'framer-motion';

interface AssetProps {
  className?: string;
  size?: number;
  interactive?: boolean;
}

/**
 * 3D Cycle Synced Fitness: Dumbbell & Floral ribbon symbolizing strength matched to biological rhythms.
 */
export const CycleSyncedFitness3D: React.FC<AssetProps> = ({
  className = '',
  size = 200,
  interactive = true,
}) => {
  return (
    <motion.div
      className={`relative inline-block select-none ${className}`}
      style={{ width: size, height: size }}
      whileHover={interactive ? { scale: 1.05, rotate: 3 } : undefined}
      transition={{ type: 'spring', stiffness: 280, damping: 20 }}
    >
      <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-[0_12px_24px_rgba(168,85,247,0.2)]">
        <defs>
          <linearGradient id="fitnessGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#A855F7" />
            <stop offset="50%" stopColor="#EC4899" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>

          <linearGradient id="steelGrip" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#F3E8FF" />
            <stop offset="50%" stopColor="#D8B4FE" />
            <stop offset="100%" stopColor="#A855F7" />
          </linearGradient>
        </defs>

        {/* Floating Pedestal Shadow */}
        <ellipse cx="100" cy="165" rx="55" ry="10" fill="#E9D5FF" opacity="0.45" />

        {/* 3D Diagonal Dumbbell Shaft */}
        <rect
          x="55"
          y="95"
          width="90"
          height="10"
          rx="5"
          transform="rotate(-25 100 100)"
          fill="url(#steelGrip)"
        />

        {/* Left Hexagonal Weight Plates */}
        <g transform="translate(60, 118) rotate(-25)">
          <rect x="-8" y="-28" width="16" height="56" rx="6" fill="url(#fitnessGrad)" />
          <rect x="-14" y="-22" width="6" height="44" rx="3" fill="#9333EA" />
          <circle cx="0" cy="0" r="4" fill="#FEF08A" />
        </g>

        {/* Right Hexagonal Weight Plates */}
        <g transform="translate(140, 82) rotate(-25)">
          <rect x="-8" y="-28" width="16" height="56" rx="6" fill="url(#fitnessGrad)" />
          <rect x="8" y="-22" width="6" height="44" rx="3" fill="#9333EA" />
          <circle cx="0" cy="0" r="4" fill="#FEF08A" />
        </g>

        {/* Wrapping Energizing Ribbon */}
        <path
          d="M60 140 C80 80 120 120 140 60"
          stroke="#FBBF24"
          strokeWidth="3.5"
          strokeLinecap="round"
          fill="none"
          strokeDasharray="4 2"
        />
        <circle cx="140" cy="60" r="4" fill="#F472B6" />
      </svg>
    </motion.div>
  );
};

/**
 * 3D Indian Superfoods & Micronutrients:
 * Bowl of moringa, amla, turmeric, sesame seeds, and saffron.
 */
export const IndianSuperfoods3D: React.FC<AssetProps> = ({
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
      <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-[0_12px_24px_rgba(245,158,11,0.22)]">
        <defs>
          <linearGradient id="bowlGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="50%" stopColor="#FDF2F8" />
            <stop offset="100%" stopColor="#E9D5FF" />
          </linearGradient>

          <radialGradient id="turmericGold" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="70%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#B45309" />
          </radialGradient>
        </defs>

        {/* 3D Ceramic Bowl */}
        <path
          d="M40 100 C40 145 65 160 100 160 C135 160 160 145 160 100 Z"
          fill="url(#bowlGrad)"
          stroke="#D8B4FE"
          strokeWidth="2.5"
        />
        <ellipse cx="100" cy="100" rx="60" ry="18" fill="#FCE7F3" stroke="#F472B6" strokeWidth="2" />

        {/* Nourishing Superfood Ingredients */}
        {/* Turmeric & Saffron Glow */}
        <circle cx="85" cy="98" r="16" fill="url(#turmericGold)" />
        <circle cx="80" cy="94" r="5" fill="#FFFBEB" opacity="0.6" />

        {/* Fresh Moringa / Curry Leaf */}
        <path d="M100 98 C115 85 130 90 125 105 C115 105 105 102 100 98 Z" fill="#34D399" />
        <path d="M102 100 L122 93" stroke="#059669" strokeWidth="1" />

        {/* Amla / Indian Gooseberry */}
        <circle cx="125" cy="95" r="11" fill="#A7F3D0" stroke="#10B981" strokeWidth="1.5" />
        <circle cx="122" cy="92" r="3" fill="#FFFFFF" opacity="0.7" />

        {/* Sesame & Flax Seed Droplets */}
        <ellipse cx="98" cy="112" rx="2.5" ry="4" fill="#78350F" transform="rotate(25 98 112)" />
        <ellipse cx="108" cy="110" rx="2" ry="3.5" fill="#92400E" transform="rotate(-15 108 110)" />
      </svg>
    </motion.div>
  );
};

/**
 * 3D Seed Cycling Mortar & Pestle:
 * Flax + Pumpkin (Follicular) & Sesame + Sunflower (Luteal).
 */
export const SeedCyclingMortar3D: React.FC<AssetProps> = ({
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
      <svg viewBox="0 0 180 180" className="w-full h-full drop-shadow-[0_10px_20px_rgba(168,85,247,0.2)]">
        <defs>
          <linearGradient id="mortarGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#EDE9FE" />
            <stop offset="100%" stopColor="#C4B5FD" />
          </linearGradient>
        </defs>

        {/* Mortar Body */}
        <path
          d="M45 90 C45 140 60 150 90 150 C120 150 135 140 135 90 Z"
          fill="url(#mortarGrad)"
          stroke="#A78BFA"
          strokeWidth="3"
        />
        <ellipse cx="90" cy="90" rx="45" ry="14" fill="#DDD6FE" />

        {/* Crushed Nutrient Seeds Inside */}
        <ellipse cx="90" cy="92" rx="30" ry="8" fill="#FBBF24" opacity="0.8" />

        {/* Wooden Pestle */}
        <rect
          x="84"
          y="35"
          width="16"
          height="65"
          rx="8"
          transform="rotate(22 92 65)"
          fill="#B45309"
          stroke="#92400E"
          strokeWidth="1.5"
        />
        <circle cx="106" cy="85" r="9" fill="#D97706" />
      </svg>
    </motion.div>
  );
};

/**
 * 3D Cellular Hydration Water Drop:
 * Translucent water droplet with glowing electrolyte mineral core.
 */
export const CellularHydration3D: React.FC<AssetProps> = ({
  className = '',
  size = 160,
  interactive = true,
}) => {
  return (
    <motion.div
      className={`relative inline-block select-none ${className}`}
      style={{ width: size, height: size }}
      whileHover={interactive ? { scale: 1.08, y: -4 } : undefined}
    >
      <svg viewBox="0 0 160 160" className="w-full h-full drop-shadow-[0_12px_24px_rgba(59,130,246,0.25)]">
        <defs>
          <linearGradient id="waterDropGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#BAE6FD" />
            <stop offset="50%" stopColor="#60A5FA" />
            <stop offset="100%" stopColor="#3B82F6" />
          </linearGradient>
        </defs>

        {/* Glowing Water Droplet */}
        <path
          d="M80 20 C80 20 125 75 125 105 C125 130 105 145 80 145 C55 145 35 130 35 105 C35 75 80 20 80 20 Z"
          fill="url(#waterDropGrad)"
          opacity="0.9"
        />

        {/* Specular Light Reflection */}
        <ellipse cx="65" cy="85" rx="10" ry="22" fill="#FFFFFF" opacity="0.55" transform="rotate(-25 65 85)" />

        {/* Electrolyte Core (Magnesium/Potassium) */}
        <circle cx="80" cy="110" r="10" fill="#FEF08A" opacity="0.9" />
        <circle cx="78" cy="108" r="3" fill="#FFFFFF" />
      </svg>
    </motion.div>
  );
};
