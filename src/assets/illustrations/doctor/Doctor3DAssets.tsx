import React from 'react';
import { motion } from 'framer-motion';

interface AssetProps {
  className?: string;
  size?: number;
  interactive?: boolean;
}

/**
 * 3D Doctor Telemedicine & Clinical Consultation:
 * Screen with female specialist avatar, medical badge, and glowing connection waves.
 */
export const DoctorTelemedicine3D: React.FC<AssetProps> = ({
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
      <svg viewBox="0 0 220 220" className="w-full h-full drop-shadow-[0_12px_28px_rgba(99,102,241,0.22)]">
        <defs>
          <linearGradient id="monitorFrame" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#E0E7FF" />
          </linearGradient>

          <linearGradient id="screenGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#EDE9FE" />
            <stop offset="50%" stopColor="#F3E8FF" />
            <stop offset="100%" stopColor="#FCE7F3" />
          </linearGradient>

          <linearGradient id="docCoat" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#F1F5F9" />
          </linearGradient>
        </defs>

        {/* Telemedicine Tablet / Screen Frame */}
        <rect x="35" y="30" width="150" height="130" rx="14" fill="url(#monitorFrame)" stroke="#C7D2FE" strokeWidth="2.5" />
        <rect x="43" y="38" width="134" height="114" rx="10" fill="url(#screenGrad)" />

        {/* Doctor Silhouette / Portrait */}
        {/* Head */}
        <circle cx="110" cy="78" r="20" fill="#F472B6" opacity="0.9" />
        {/* Hair Bun */}
        <circle cx="110" cy="65" r="14" fill="#831843" />
        <circle cx="110" cy="54" r="8" fill="#831843" />
        {/* Face highlight */}
        <ellipse cx="110" cy="80" rx="14" ry="16" fill="#FBCFE8" />

        {/* Lab Coat / Scrubs */}
        <path d="M78 135 C78 108 92 102 110 102 C128 102 142 108 142 135 Z" fill="url(#docCoat)" stroke="#CBD5E1" strokeWidth="1.5" />
        {/* Teal scrubs collar */}
        <path d="M102 102 L110 114 L118 102 Z" fill="#2DD4BF" />

        {/* Stethoscope around neck */}
        <path d="M96 104 C96 122 124 122 124 104" stroke="#6366F1" strokeWidth="3" fill="none" strokeLinecap="round" />
        <circle cx="118" cy="124" r="4.5" fill="#4F46E5" />

        {/* Secure Telemedicine Green Pulse Dot */}
        <circle cx="160" cy="48" r="4" fill="#10B981" />
        <circle cx="160" cy="48" r="7" stroke="#10B981" strokeWidth="1" opacity="0.6" />

        {/* Monitor Stand */}
        <path d="M95 160 L85 185 L135 185 L125 160 Z" fill="#CBD5E1" />
        <ellipse cx="110" cy="185" rx="35" ry="6" fill="#94A3B8" />
      </svg>
    </motion.div>
  );
};

/**
 * 3D Stethoscope: Curved binaural stethoscope with golden chest piece.
 */
export const Stethoscope3D: React.FC<AssetProps> = ({
  className = '',
  size = 180,
  interactive = true,
}) => {
  return (
    <motion.div
      className={`relative inline-block select-none ${className}`}
      style={{ width: size, height: size }}
      whileHover={interactive ? { scale: 1.05, rotate: 3 } : undefined}
    >
      <svg viewBox="0 0 180 180" className="w-full h-full drop-shadow-[0_10px_20px_rgba(99,102,241,0.2)]">
        <defs>
          <linearGradient id="metalTube" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#CBD5E1" />
            <stop offset="50%" stopColor="#F8FAFC" />
            <stop offset="100%" stopColor="#94A3B8" />
          </linearGradient>

          <radialGradient id="chestPiece" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="65%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#D97706" />
          </radialGradient>
        </defs>

        {/* Binaural Arc */}
        <path
          d="M60 40 C60 80 120 80 120 40"
          stroke="url(#metalTube)"
          strokeWidth="6"
          strokeLinecap="round"
          fill="none"
        />

        {/* Earpieces */}
        <circle cx="60" cy="38" r="5" fill="#475569" />
        <circle cx="120" cy="38" r="5" fill="#475569" />

        {/* Flexible Tubing */}
        <path
          d="M90 74 C90 120 50 110 50 140 C50 160 100 165 115 135"
          stroke="#818CF8"
          strokeWidth="6.5"
          strokeLinecap="round"
          fill="none"
        />

        {/* Chestpiece Diaphragm */}
        <circle cx="120" cy="130" r="16" fill="url(#chestPiece)" />
        <circle cx="120" cy="130" r="11" fill="#FFFFFF" opacity="0.6" />
        <circle cx="120" cy="130" r="5" fill="#F59E0B" />
      </svg>
    </motion.div>
  );
};
