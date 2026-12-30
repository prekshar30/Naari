import React from 'react';

interface NaariLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'hero';
  showText?: boolean;
  showTagline?: boolean;
  className?: string;
  animated?: boolean;
  onClick?: () => void;
}

export const NaariLogo: React.FC<NaariLogoProps> = ({
  size = 'md',
  showText = true,
  showTagline = false,
  className = '',
  animated = false,
  onClick,
}) => {
  // Dimensions mapping
  const sizeMap = {
    sm: { icon: 32, text: 'text-lg', badge: 'text-[8px]' },
    md: { icon: 42, text: 'text-2xl', badge: 'text-[9px]' },
    lg: { icon: 56, text: 'text-3xl', badge: 'text-[10px]' },
    xl: { icon: 72, text: 'text-4xl', badge: 'text-xs' },
    hero: { icon: 96, text: 'text-5xl sm:text-6xl', badge: 'text-xs' },
  };

  const currentSize = sizeMap[size];

  return (
    <div
      onClick={onClick}
      className={`inline-flex items-center gap-3 select-none ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      {/* 3D-Inspired Feminine Bloom & Wellness Symbol */}
      <div
        className={`relative shrink-0 ${animated ? 'hover:scale-105 transition-transform duration-500' : ''}`}
        style={{ width: currentSize.icon, height: currentSize.icon }}
      >
        <svg
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full filter drop-shadow-[0_8px_16px_rgba(131,77,224,0.28)]"
        >
          <defs>
            {/* Outer Petal Gradients */}
            <linearGradient id="naariPetalTop" x1="50" y1="4" x2="50" y2="60" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#BD9EF3" />
              <stop offset="50%" stopColor="#9E71EB" />
              <stop offset="100%" stopColor="#6C36CA" />
            </linearGradient>

            <linearGradient id="naariPetalRight" x1="96" y1="50" x2="40" y2="50" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F4A6BC" />
              <stop offset="60%" stopColor="#DA4475" />
              <stop offset="100%" stopColor="#834DE0" />
            </linearGradient>

            <linearGradient id="naariPetalBottom" x1="50" y1="96" x2="50" y2="40" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#834DE0" />
              <stop offset="50%" stopColor="#6C36CA" />
              <stop offset="100%" stopColor="#3D157D" />
            </linearGradient>

            <linearGradient id="naariPetalLeft" x1="4" y1="50" x2="60" y2="50" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#D7C3F8" />
              <stop offset="60%" stopColor="#9E71EB" />
              <stop offset="100%" stopColor="#6C36CA" />
            </linearGradient>

            {/* Core Vitality Star & Soft Butter Yellow Pollen Glow */}
            <radialGradient id="naariVitalityCore" cx="50" cy="50" r="28" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="35%" stopColor="#FFF28A" />
              <stop offset="65%" stopColor="#F6D226" />
              <stop offset="100%" stopColor="#834DE0" stopOpacity="0" />
            </radialGradient>

            {/* Specular 3D Reflection */}
            <linearGradient id="naariGlassSheen" x1="20" y1="10" x2="80" y2="70" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.75" />
              <stop offset="30%" stopColor="#FFFFFF" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>

            {/* Subtle shadow filter */}
            <filter id="bloomDepth" x="-10%" y="-10%" width="120%" height="120%">
              <feDropShadow dx="0" dy="4" stdDeviation="3" floodColor="#3D157D" floodOpacity="0.25" />
            </filter>
          </defs>

          {/* Background Ambient Glow */}
          <circle cx="50" cy="50" r="42" fill="url(#naariVitalityCore)" opacity="0.35" />

          {/* Layer 1: Ethereal Bloom Petals in 3D Cross/Flower Harmony */}
          <g filter="url(#bloomDepth)">
            {/* Top North Petal */}
            <path
              d="M50 6 C62 24, 70 38, 50 50 C30 38, 38 24, 50 6 Z"
              fill="url(#naariPetalTop)"
            />
            {/* Bottom South Petal */}
            <path
              d="M50 94 C38 76, 30 62, 50 50 C70 62, 62 76, 50 94 Z"
              fill="url(#naariPetalBottom)"
            />
            {/* East Petal (Pastel Pink/Blush Vitality) */}
            <path
              d="M94 50 C76 62, 62 70, 50 50 C62 30, 76 38, 94 50 Z"
              fill="url(#naariPetalRight)"
            />
            {/* West Petal (Soft Lilac Harmony) */}
            <path
              d="M6 50 C24 38, 38 30, 50 50 C38 70, 24 62, 6 50 Z"
              fill="url(#naariPetalLeft)"
            />
          </g>

          {/* Layer 2: Intersecting Diagonal Fluid Curves for 3D Organic Depth */}
          <path
            d="M24 24 C38 32, 62 32, 76 24 C68 38, 68 62, 76 76 C62 68, 38 68, 24 76 C32 62, 32 38, 24 24 Z"
            fill="url(#naariGlassSheen)"
            opacity="0.65"
          />

          {/* Layer 3: Central Clinical Wellness Symbol (Ethereal 4-point Vitality Sparkle/Cross) */}
          <path
            d="M50 28 C50 40, 40 50, 28 50 C40 50, 50 60, 50 72 C50 60, 60 50, 72 50 C60 50, 50 40, 50 28 Z"
            fill="#FFFFFF"
            className="filter drop-shadow-[0_0_6px_rgba(255,255,255,0.9)]"
          />

          {/* Layer 4: Pollen Glow Core (Soft Butter Yellow) */}
          <circle cx="50" cy="50" r="7" fill="#FFF28A" />
          <circle cx="50" cy="50" r="4" fill="#FFFFFF" />
        </svg>

        {/* Ambient Halo behind logo */}
        <div className="absolute inset-0 bg-naari-lavender-400/20 rounded-full blur-md -z-10 animate-pulse-subtle" />
      </div>

      {/* Brand Typography & Wordmark */}
      {showText && (
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <span
              className={`font-serif font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-naari-lavender-800 via-naari-lavender-600 to-naari-pink-500 ${currentSize.text}`}
            >
              NAARI
            </span>
            <span
              className={`font-sans font-bold tracking-widest uppercase bg-gradient-to-r from-naari-lavender-100 to-naari-pink-100 text-naari-lavender-800 px-2 py-0.5 rounded-full border border-naari-lavender-200/80 ${currentSize.badge}`}
            >
              Clinical
            </span>
          </div>
          {showTagline && (
            <p className="text-[11px] font-medium text-slate-500 tracking-tight -mt-0.5 line-clamp-1">
              Where feminine vitality meets clinical insight
            </p>
          )}
        </div>
      )}
    </div>
  );
};
