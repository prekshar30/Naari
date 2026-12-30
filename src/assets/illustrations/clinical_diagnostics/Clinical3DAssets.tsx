import React from 'react';
import { motion } from 'framer-motion';

interface AssetProps {
  className?: string;
  size?: number;
  interactive?: boolean;
}

/**
 * 3D Holographic Lab Report: Translucent floating lab report with data charts and clinical seal.
 */
export const HolographicLabReport3D: React.FC<AssetProps> = ({
  className = '',
  size = 200,
  interactive = true,
}) => {
  return (
    <motion.div
      className={`relative inline-block select-none ${className}`}
      style={{ width: size, height: size }}
      whileHover={interactive ? { scale: 1.05, y: -4 } : undefined}
      transition={{ type: 'spring', stiffness: 280, damping: 20 }}
    >
      <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-[0_12px_28px_rgba(99,102,241,0.25)]">
        <defs>
          <linearGradient id="docGlass" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#EEF2FF" stopOpacity="0.85" />
          </linearGradient>

          <linearGradient id="sealGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="60%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>
        </defs>

        {/* 3D Slanted Document Base */}
        <path
          d="M45 30 L135 20 L160 160 L70 170 Z"
          fill="url(#docGlass)"
          stroke="#C7D2FE"
          strokeWidth="2"
        />

        {/* Top Header Bar */}
        <path d="M52 42 L130 34" stroke="#6366F1" strokeWidth="4" strokeLinecap="round" />
        <path d="M55 54 L110 48" stroke="#A5B4FC" strokeWidth="2.5" strokeLinecap="round" />

        {/* Mini Data Bar Chart */}
        <rect x="62" y="75" width="8" height="24" rx="2" fill="#818CF8" />
        <rect x="74" y="65" width="8" height="34" rx="2" fill="#C084FC" />
        <rect x="86" y="82" width="8" height="17" rx="2" fill="#34D399" />
        <rect x="98" y="70" width="8" height="29" rx="2" fill="#F472B6" />

        {/* Clinical Rows */}
        <path d="M62 115 L140 108" stroke="#E0E7FF" strokeWidth="3" strokeLinecap="round" />
        <path d="M64 125 L132 118" stroke="#E0E7FF" strokeWidth="3" strokeLinecap="round" />

        {/* Cryptographic Seal & Ribbon */}
        <circle cx="125" cy="138" r="14" fill="url(#sealGold)" />
        <circle cx="125" cy="138" r="10" fill="none" stroke="#FFFFFF" strokeWidth="1.5" strokeDasharray="3 2" />
        <path d="M125 152 L120 168 L125 163 L130 168 Z" fill="#F59E0B" />
      </svg>
    </motion.div>
  );
};

/**
 * 3D Biomarker Vial: Glass test tube with glowing hormone serum and meniscus.
 */
export const BiomarkerVial3D: React.FC<AssetProps> = ({
  className = '',
  size = 180,
  interactive = true,
}) => {
  return (
    <motion.div
      className={`relative inline-block select-none ${className}`}
      style={{ width: size, height: size }}
      whileHover={interactive ? { scale: 1.05, rotate: -4 } : undefined}
    >
      <svg viewBox="0 0 180 180" className="w-full h-full drop-shadow-[0_12px_24px_rgba(168,85,247,0.22)]">
        <defs>
          <linearGradient id="serumGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#F472B6" />
            <stop offset="60%" stopColor="#C084FC" />
            <stop offset="100%" stopColor="#818CF8" />
          </linearGradient>
        </defs>

        {/* Rubber Stopper */}
        <rect x="76" y="24" width="28" height="10" rx="3" fill="#6B7280" />
        <rect x="79" y="32" width="22" height="6" fill="#4B5563" />

        {/* Glass Cylinder */}
        <path
          d="M80 38 L80 135 C80 146 100 146 100 135 L100 38 Z"
          fill="#FFFFFF"
          fillOpacity="0.4"
          stroke="#C4B5FD"
          strokeWidth="2.5"
        />

        {/* Active Biomarker Serum */}
        <path
          d="M82 75 C87 73 93 77 98 75 L98 134 C98 143 82 143 82 134 Z"
          fill="url(#serumGrad)"
          opacity="0.9"
        />

        {/* Measurement Hash Marks */}
        <line x1="94" y1="50" x2="98" y2="50" stroke="#A78BFA" strokeWidth="1.5" />
        <line x1="91" y1="62" x2="98" y2="62" stroke="#A78BFA" strokeWidth="2" />
        <line x1="94" y1="74" x2="98" y2="74" stroke="#A78BFA" strokeWidth="1.5" />
        <line x1="91" y1="86" x2="98" y2="86" stroke="#FFFFFF" strokeWidth="2" />
        <line x1="94" y1="98" x2="98" y2="98" stroke="#FFFFFF" strokeWidth="1.5" />

        {/* Glass Highlight */}
        <line x1="84" y1="42" x2="84" y2="130" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
      </svg>
    </motion.div>
  );
};

/**
 * 3D Clinical Dossier Seal: Official medical verification badge.
 */
export const ClinicalDossierSeal3D: React.FC<AssetProps> = ({
  className = '',
  size = 140,
}) => {
  return (
    <div className={`relative inline-block select-none ${className}`} style={{ width: size, height: size }}>
      <svg viewBox="0 0 140 140" className="w-full h-full drop-shadow-[0_8px_20px_rgba(16,185,129,0.25)]">
        <defs>
          <linearGradient id="sealShieldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#34D399" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
        </defs>

        {/* Outer Rosette */}
        <circle cx="70" cy="70" r="58" fill="#ECFDF5" stroke="#A7F3D0" strokeWidth="2" />
        <circle cx="70" cy="70" r="48" fill="url(#sealShieldGrad)" />

        {/* Caduceus / Cross Clinical Icon */}
        <rect x="64" y="44" width="12" height="52" rx="4" fill="#FFFFFF" />
        <rect x="44" y="64" width="52" height="12" rx="4" fill="#FFFFFF" />

        {/* Checkmark Accent */}
        <circle cx="86" cy="86" r="14" fill="#FEF08A" stroke="#F59E0B" strokeWidth="2" />
        <path d="M80 86 L84 90 L92 81" stroke="#B45309" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </svg>
    </div>
  );
};
