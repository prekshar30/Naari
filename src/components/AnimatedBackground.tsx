import React from 'react';
import { motion } from 'framer-motion';
import { CornerFloralArtwork } from '../assets/backgrounds/CornerFloralArtwork';
import { FloatingPetalsCanvas } from '../assets/backgrounds/FloatingPetalsCanvas';
import { IridescentBubblesCanvas } from '../assets/backgrounds/IridescentBubblesCanvas';
import { FlowingRibbonsCanvas } from '../assets/backgrounds/FlowingRibbonsCanvas';

export type BackgroundTheme =
  | 'landing'
  | 'dashboard'
  | 'cycle'
  | 'pcos'
  | 'fitness'
  | 'nutrition'
  | 'sleep'
  | 'reports'
  | 'doctor'
  | 'organisation';

interface AnimatedBackgroundProps {
  theme?: BackgroundTheme;
  intensity?: 'gentle' | 'normal' | 'lush';
  showCornerFlorals?: boolean;
  showPetals?: boolean;
  showBubbles?: boolean;
  showRibbons?: boolean;
  showArtworkLayer?: boolean;
}

/**
 * Premium Unified Animated Background System for NAARI:
 * - Full-screen dreamy lavender, lilac, pastel pink, and butter-yellow artwork layer
 * - Large 3D corner floral cascades framing screen edges
 * - Falling sakura petals drifting across depth planes
 * - Floating iridescent soap bubbles and glowing pearl orbs
 * - Undulating translucent silk ribbons
 * - Strictly pointer-events-none -z-10
 */
export const AnimatedBackground: React.FC<AnimatedBackgroundProps> = ({
  theme = 'landing',
  intensity = 'normal',
  showCornerFlorals = true,
  showPetals = true,
  showBubbles = true,
  showRibbons = true,
  showArtworkLayer = true,
}) => {
  // Theme-specific artwork layer image selection
  const getBackgroundImage = () => {
    switch (theme) {
      case 'landing':
        return '/backgrounds/dreamy_lavender_bloom_bg.jpg';
      case 'dashboard':
        return '/backgrounds/swirling_pastel_ribbons.jpg';
      case 'cycle':
        return '/backgrounds/corner_floral_cascades.jpg';
      case 'fitness':
      case 'nutrition':
        return '/backgrounds/swirling_pastel_ribbons.jpg';
      case 'sleep':
      case 'reports':
      case 'doctor':
      case 'organisation':
        return '/backgrounds/iridescent_glass_bubbles.jpg';
      default:
        return '/backgrounds/dreamy_lavender_bloom_bg.jpg';
    }
  };

  // Theme-specific tint accents
  const getThemeGradients = () => {
    switch (theme) {
      case 'landing':
        return 'from-purple-100/70 via-pink-50/60 to-amber-50/50';
      case 'dashboard':
        return 'from-fuchsia-100/60 via-purple-50/70 to-pink-50/50';
      case 'cycle':
        return 'from-rose-100/65 via-purple-50/70 to-amber-50/50';
      case 'pcos':
        return 'from-amber-100/60 via-pink-50/65 to-purple-50/60';
      case 'fitness':
        return 'from-purple-100/60 via-pink-100/50 to-emerald-50/40';
      case 'nutrition':
        return 'from-emerald-50/60 via-amber-50/50 to-purple-50/50';
      case 'sleep':
        return 'from-indigo-100/70 via-purple-100/60 to-pink-50/50';
      case 'reports':
      case 'doctor':
        return 'from-indigo-50/70 via-purple-50/60 to-teal-50/40';
      default:
        return 'from-purple-100/70 via-pink-50/60 to-amber-50/50';
    }
  };

  return (
    <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden select-none">
      {/* 1. Base Layer: Dreamy Pastel Gradient Atmosphere */}
      <div className={`absolute inset-0 bg-gradient-to-br ${getThemeGradients()} opacity-90`} />

      {/* 2. Actual Real Artwork Image Layer with Slow Breathing Ambient Motion */}
      {showArtworkLayer && (
        <motion.div
          animate={{
            scale: [1, 1.04, 1],
            opacity: [0.35, 0.45, 0.35],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="absolute inset-0 bg-cover bg-center mix-blend-multiply opacity-40 filter saturate-125"
          style={{
            backgroundImage: `url(${getBackgroundImage()})`,
          }}
        />
      )}

      {/* 3. Luminous Shimmer Light Ray & Bokeh Circles */}
      <div className="absolute -top-[10%] left-[15%] w-[45vw] h-[45vw] rounded-full bg-gradient-to-br from-pink-300/35 via-purple-300/25 to-transparent blur-[90px] animate-pulse duration-[8000ms]" />
      <div className="absolute top-[40%] -right-[10%] w-[50vw] h-[50vw] rounded-full bg-gradient-to-bl from-amber-200/35 via-rose-200/30 to-transparent blur-[110px] animate-pulse duration-[10000ms]" />
      <div className="absolute -bottom-[15%] left-[25%] w-[55vw] h-[55vw] rounded-full bg-gradient-to-tr from-fuchsia-200/40 via-purple-200/30 to-transparent blur-[120px] animate-pulse duration-[12000ms]" />

      {/* 4. Animated Flowing Translucent Silk Ribbons */}
      {showRibbons && <FlowingRibbonsCanvas theme={theme} />}

      {/* 5. Large 3D Corner Floral Artwork framing the page */}
      {showCornerFlorals && (
        <>
          <CornerFloralArtwork position="top-left" size={360} opacity={0.88} />
          <CornerFloralArtwork position="top-right" size={340} opacity={0.85} />
          <CornerFloralArtwork position="bottom-right" size={380} opacity={0.78} />
        </>
      )}

      {/* 6. Falling Sakura Petals Particle Engine */}
      {showPetals && <FloatingPetalsCanvas count={34} intensity={intensity} />}

      {/* 7. Iridescent Soap Bubbles & Glowing Pearl Orbs */}
      {showBubbles && <IridescentBubblesCanvas count={14} />}

      {/* 8. Subtle Frosted Glass Texture Grain */}
      <div
        className="absolute inset-0 opacity-[0.025] mix-blend-overlay"
        style={{
          backgroundImage: `radial-gradient(#000 1px, transparent 1px)`,
          backgroundSize: '24px 24px',
        }}
      />
    </div>
  );
};
