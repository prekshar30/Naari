import React, { useId } from 'react';
import { motion } from 'framer-motion';
import { EmotionState } from '../services/taraIntelligence';

export type TaraVisualState =
  | 'idle'
  | 'listening'
  | 'thinking'
  | 'speaking'
  | 'task_completed';

interface TaraAvatarProps {
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  state?: TaraVisualState;
  isSpeaking?: boolean;
  isListening?: boolean;
  isThinking?: boolean;
  isTaskCompleted?: boolean;
  emotion?: EmotionState;
  className?: string;
}

export const TaraAvatar: React.FC<TaraAvatarProps> = ({
  size = 'md',
  state,
  isSpeaking = false,
  isListening = false,
  isThinking = false,
  isTaskCompleted = false,
  emotion = 'neutral',
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');

  const resolvedState: TaraVisualState =
    state ||
    (isTaskCompleted
      ? 'task_completed'
      : isSpeaking
      ? 'speaking'
      : isThinking
      ? 'thinking'
      : isListening
      ? 'listening'
      : 'idle');

  const sizeMap: Record<NonNullable<TaraAvatarProps['size']>, string> = {
    sm: 'w-11 h-11',
    md: 'w-14 h-14',
    lg: 'w-20 h-20',
    xl: 'w-28 h-28',
    '2xl': 'w-32 h-32',
  };

  // Naari theme-aligned aura & lighting palette (pinkish-lavender, pastel pink, soft purple)
  const getPalette = () => {
    if (resolvedState === 'task_completed') {
      return {
        aura: 'from-emerald-200/70 via-pink-200/70 to-purple-300/70',
        ringColor: 'border-emerald-400/70',
        haloStart: '#F2A9C0',
        haloEnd: '#9E71EB',
        cheekColor: '#F472B6',
      };
    }
    if (resolvedState === 'listening') {
      return {
        aura: 'from-rose-300/70 via-pink-200/70 to-purple-300/70',
        ringColor: 'border-rose-400/75',
        haloStart: '#E8749B',
        haloEnd: '#BD9EF3',
        cheekColor: '#F472B6',
      };
    }
    if (resolvedState === 'thinking') {
      return {
        aura: 'from-amber-200/70 via-purple-200/70 to-pink-200/70',
        ringColor: 'border-purple-400/70',
        haloStart: '#FFE652',
        haloEnd: '#9E71EB',
        cheekColor: '#F9A8D4',
      };
    }
    if (resolvedState === 'speaking') {
      return {
        aura: 'from-purple-300/75 via-pink-300/75 to-fuchsia-200/70',
        ringColor: 'border-purple-500/75',
        haloStart: '#9E71EB',
        haloEnd: '#DA4475',
        cheekColor: '#F472B6',
      };
    }

    // Idle with subtle emotional tint
    if (emotion === 'anxious' || emotion === 'sad' || emotion === 'fatigued') {
      return {
        aura: 'from-purple-200/70 via-lavender-200/60 to-pink-200/60',
        ringColor: 'border-purple-300/70',
        haloStart: '#BD9EF3',
        haloEnd: '#E8749B',
        cheekColor: '#F9A8D4',
      };
    }

    return {
      aura: 'from-purple-300/65 via-pink-200/65 to-amber-100/55',
      ringColor: 'border-purple-300/70',
      haloStart: '#9E71EB',
      haloEnd: '#F2A9C0',
      cheekColor: '#F472B6',
    };
  };

  const palette = getPalette();

  // Lightweight transform-only body motion per state
  const floatAnimation =
    resolvedState === 'speaking'
      ? { y: [0, -2.5, 0, -1.5, 0], scale: [1, 1.025, 1, 1.02, 1] }
      : resolvedState === 'listening'
      ? { y: [0, -2, 0], rotate: [0, -1.5, 0] }
      : resolvedState === 'thinking'
      ? { y: [0, -3, 0], rotate: [0, 2, -1, 0] }
      : resolvedState === 'task_completed'
      ? { y: [0, -5, 0], scale: [1, 1.06, 1] }
      : { y: [0, -2.5, 0] };

  const floatDuration =
    resolvedState === 'speaking'
      ? 1.4
      : resolvedState === 'task_completed'
      ? 1.2
      : resolvedState === 'thinking'
      ? 2.4
      : 3.8;

  return (
    <div
      className={`relative flex items-center justify-center select-none ${sizeMap[size]} ${className}`}
      data-tara-state={resolvedState}
    >
      {/* Ambient Lavender-Pink 3D Aura Halo */}
      <div
        className={`absolute -inset-1.5 rounded-full bg-gradient-to-tr ${palette.aura} blur-md transition-all duration-500 ${
          resolvedState === 'speaking' || resolvedState === 'listening'
            ? 'opacity-95 scale-110'
            : 'opacity-80 scale-100'
        }`}
      />

      {/* State-reactive Ripple Rings (Listening & Speaking) */}
      {(resolvedState === 'listening' || resolvedState === 'speaking') && (
        <>
          <span
            className={`absolute -inset-1 rounded-full border-2 ${palette.ringColor} animate-ping pointer-events-none`}
            style={{ animationDuration: resolvedState === 'listening' ? '1.3s' : '1.6s' }}
          />
          <span
            className={`absolute -inset-2.5 rounded-full border ${palette.ringColor} opacity-45 animate-pulse pointer-events-none`}
          />
        </>
      )}

      {/* Thinking Orbit Sparkles */}
      {resolvedState === 'thinking' && (
        <motion.div
          className="absolute inset-0 pointer-events-none z-20"
          animate={{ rotate: 360 }}
          transition={{ duration: 4.5, repeat: Infinity, ease: 'linear' }}
        >
          <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-naari-butter-300 shadow-[0_0_8px_#FFE652]" />
          <span className="absolute bottom-0 right-1 w-2 h-2 rounded-full bg-naari-lavender-400 shadow-[0_0_8px_#BD9EF3]" />
        </motion.div>
      )}

      {/* Task Completed Sparkle Crown */}
      {resolvedState === 'task_completed' && (
        <motion.div
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: [0.9, 1.08, 1], opacity: 1 }}
          className="absolute -top-1.5 -right-1.5 z-30 w-5 h-5 rounded-full bg-gradient-to-tr from-emerald-500 to-teal-400 text-white shadow-md border-2 border-white flex items-center justify-center text-[10px] font-black"
          title="Task completed"
        >
          ✓
        </motion.div>
      )}

      {/* 3D Stylized Female Character Medallion */}
      <motion.div
        animate={floatAnimation}
        transition={{
          duration: floatDuration,
          repeat: resolvedState === 'task_completed' ? 2 : Infinity,
          ease: 'easeInOut',
        }}
        className="relative w-full h-full rounded-full overflow-hidden shadow-[0_10px_28px_rgba(131,77,224,0.28)] ring-2 ring-white/90 bg-gradient-to-b from-[#FAF5FF] via-[#FDF2F8] to-[#F3E8FF] z-10"
      >
        <svg viewBox="0 0 120 120" className="w-full h-full">
          <defs>
            {/* Pearl Glass Medallion Backdrop */}
            <radialGradient id={`bg-${uid}`} cx="35%" cy="25%" r="75%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="45%" stopColor="#F4EEFD" />
              <stop offset="85%" stopColor="#FCE8EE" />
              <stop offset="100%" stopColor="#E9DEFB" />
            </radialGradient>

            {/* 3D Sculpted Hair Gradient (Deep Plum-Lavender) */}
            <linearGradient id={`hair-${uid}`} x1="15%" y1="0%" x2="85%" y2="100%">
              <stop offset="0%" stopColor="#6C36CA" />
              <stop offset="45%" stopColor="#4C1D95" />
              <stop offset="80%" stopColor="#3B125E" />
              <stop offset="100%" stopColor="#260B54" />
            </linearGradient>

            {/* Hair Specular Highlight (Pastel Pink & Lilac Sheen) */}
            <linearGradient id={`hairShine-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#F2A9C0" stopOpacity="0" />
              <stop offset="50%" stopColor="#F8D0DD" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#D7C3F8" stopOpacity="0" />
            </linearGradient>

            {/* 3D Porcelain Warm Skin Gradient */}
            <radialGradient id={`skin-${uid}`} cx="42%" cy="34%" r="65%">
              <stop offset="0%" stopColor="#FFF7F2" />
              <stop offset="58%" stopColor="#FCE4D8" />
              <stop offset="92%" stopColor="#F5CBBF" />
              <stop offset="100%" stopColor="#EAB8AC" />
            </radialGradient>

            {/* 3D Lavender-Pink Top / Tunic Gradient */}
            <linearGradient id={`dress-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#BD9EF3" />
              <stop offset="52%" stopColor="#9E71EB" />
              <stop offset="100%" stopColor="#E8749B" />
            </linearGradient>

            {/* Lotus Hairpin Glow */}
            <linearGradient id={`lotus-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFE652" />
              <stop offset="50%" stopColor="#F8D0DD" />
              <stop offset="100%" stopColor="#DA4475" />
            </linearGradient>

            {/* Subtle 3D Drop Shadow */}
            <filter id={`shadow-${uid}`} x="-15%" y="-15%" width="130%" height="130%">
              <feDropShadow dx="0" dy="2" stdDeviation="2.2" floodColor="#5525A6" floodOpacity="0.22" />
            </filter>
          </defs>

          {/* Background Medallion */}
          <circle cx="60" cy="60" r="60" fill={`url(#bg-${uid})`} />

          {/* Soft Pastel Halo Arc Behind Head */}
          <circle
            cx="60"
            cy="52"
            r="39"
            fill="none"
            stroke={palette.haloStart}
            strokeOpacity="0.25"
            strokeWidth="2.5"
          />

          {/* Back Long Hair Volume */}
          <path
            d="M 24 62 C 20 34 36 16 60 16 C 84 16 100 34 96 62 C 97 86 91 106 82 114 L 38 114 C 29 106 23 86 24 62 Z"
            fill={`url(#hair-${uid})`}
          />

          {/* Shoulders / 3D Sculpted Lavender-Pink Collar */}
          <path
            d="M 24 120 C 26 98 40 90 60 90 C 80 90 94 98 96 120 Z"
            fill={`url(#dress-${uid})`}
            filter={`url(#shadow-${uid})`}
          />
          {/* Collar Pearl Trim */}
          <path
            d="M 42 94 Q 60 104 78 94"
            fill="none"
            stroke="#FFFDE5"
            strokeWidth="2.2"
            strokeLinecap="round"
            opacity="0.9"
          />
          {/* Tiny Pearl Pendant */}
          <circle cx="60" cy="102" r="2.6" fill="#FFE652" stroke="#FFFFFF" strokeWidth="1" />

          {/* Neck with Soft Chin Shadow */}
          <path d="M 52 76 L 68 76 L 68 94 C 63 97 57 97 52 94 Z" fill={`url(#skin-${uid})`} />
          <ellipse cx="60" cy="83" rx="8" ry="3.5" fill="#D79381" opacity="0.32" />

          {/* Glowing Pearl Ear Cuff / Earrings */}
          <circle cx="34.5" cy="60" r="3.4" fill="#FDE68A" stroke="#FFFFFF" strokeWidth="1" />
          <circle cx="85.5" cy="60" r="3.4" fill="#FDE68A" stroke="#FFFFFF" strokeWidth="1" />
          {resolvedState === 'listening' && (
            <>
              <circle cx="34.5" cy="60" r="5.5" fill="none" stroke="#EC4899" strokeWidth="1.2" opacity="0.7" />
              <circle cx="85.5" cy="60" r="5.5" fill="none" stroke="#EC4899" strokeWidth="1.2" opacity="0.7" />
            </>
          )}

          {/* Ears */}
          <ellipse cx="35.5" cy="57" rx="3.8" ry="5.5" fill="#F5CBBF" />
          <ellipse cx="84.5" cy="57" rx="3.8" ry="5.5" fill="#F5CBBF" />

          {/* 3D Sculpted Face */}
          <path
            d="M 36 51 C 36 33 46 25 60 25 C 74 25 84 33 84 51 C 84 69 73 82 60 82 C 47 82 36 69 36 51 Z"
            fill={`url(#skin-${uid})`}
            filter={`url(#shadow-${uid})`}
          />

          {/* Soft 3D Nose Bridge & Tip Highlight */}
          <path
            d="M 59.5 55 Q 61.5 60.5 59 62.5"
            fill="none"
            stroke="#DFA598"
            strokeWidth="1.4"
            strokeLinecap="round"
          />

          {/* Pastel Pink Rosy Cheeks */}
          <ellipse
            cx="44"
            cy="63"
            rx="5.6"
            ry="3.1"
            fill={palette.cheekColor}
            opacity={resolvedState === 'task_completed' ? 0.55 : 0.36}
          />
          <ellipse
            cx="76"
            cy="63"
            rx="5.6"
            ry="3.1"
            fill={palette.cheekColor}
            opacity={resolvedState === 'task_completed' ? 0.55 : 0.36}
          />

          {/* Expressive Eyebrows */}
          <motion.g
            animate={
              resolvedState === 'listening' || resolvedState === 'thinking'
                ? { y: -1.3 }
                : resolvedState === 'speaking'
                ? { y: [0, -1, 0] }
                : { y: 0 }
            }
            transition={{ duration: 1.5, repeat: resolvedState === 'speaking' ? Infinity : 0 }}
          >
            <path
              d="M 42 46 Q 48 43.2 53.5 45.8"
              fill="none"
              stroke="#4C1D95"
              strokeWidth="1.9"
              strokeLinecap="round"
            />
            <path
              d="M 66.5 45.8 Q 72 43.2 78 46"
              fill="none"
              stroke="#4C1D95"
              strokeWidth="1.9"
              strokeLinecap="round"
            />
          </motion.g>

          {/* Eyes Layer */}
          {resolvedState === 'task_completed' ? (
            /* Happy Crescent Joyful Eyes */
            <g>
              <path
                d="M 43 54.5 Q 48.5 49 54 54.5"
                fill="none"
                stroke="#3D157D"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <path
                d="M 66 54.5 Q 71.5 49 77 54.5"
                fill="none"
                stroke="#3D157D"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </g>
          ) : (
            /* Expressive 3D Glossy Eyes with Natural Blink */
            <motion.g
              animate={
                resolvedState === 'idle'
                  ? { scaleY: [1, 1, 0.08, 1, 1] }
                  : resolvedState === 'thinking'
                  ? { x: [0, 1.8, 1.8, 0], y: [0, -1.2, -1.2, 0] }
                  : { scaleY: 1 }
              }
              transition={
                resolvedState === 'idle'
                  ? { duration: 4.2, times: [0, 0.88, 0.92, 0.96, 1], repeat: Infinity }
                  : { duration: 2.2, repeat: resolvedState === 'thinking' ? Infinity : 0 }
              }
              style={{ transformOrigin: '60px 54px' }}
            >
              {/* Eye Whites */}
              <ellipse cx="48.5" cy="54" rx="5.2" ry="5.5" fill="#FFFFFF" />
              <ellipse cx="71.5" cy="54" rx="5.2" ry="5.5" fill="#FFFFFF" />

              {/* Rich Violet-Plum Irises */}
              <circle cx="48.8" cy="54.2" r="3.9" fill="#5525A6" />
              <circle cx="71.2" cy="54.2" r="3.9" fill="#5525A6" />

              {/* Inner Pupils */}
              <circle cx="48.8" cy="54.3" r="2.1" fill="#1E093F" />
              <circle cx="71.2" cy="54.3" r="2.1" fill="#1E093F" />

              {/* Glossy 3D Catchlights */}
              <circle cx="50.3" cy="52.4" r="1.35" fill="#FFFFFF" />
              <circle cx="72.7" cy="52.4" r="1.35" fill="#FFFFFF" />
              <circle cx="47.4" cy="55.8" r="0.65" fill="#F8D0DD" />
              <circle cx="69.8" cy="55.8" r="0.65" fill="#F8D0DD" />

              {/* Delicate Upper Lash Line */}
              <path
                d="M 42.5 52.5 Q 48.5 47.8 54.5 52.5"
                fill="none"
                stroke="#260B54"
                strokeWidth="2.1"
                strokeLinecap="round"
              />
              <path
                d="M 65.5 52.5 Q 71.5 47.8 77.5 52.5"
                fill="none"
                stroke="#260B54"
                strokeWidth="2.1"
                strokeLinecap="round"
              />
            </motion.g>
          )}

          {/* Mouth Layer (State-Reactive Speaking / Smiling / Thinking) */}
          {resolvedState === 'speaking' ? (
            <motion.ellipse
              cx="60"
              cy="70"
              rx="4.8"
              ry="2.6"
              fill="#C22C5C"
              stroke="#9D174D"
              strokeWidth="0.9"
              animate={{
                ry: [1.3, 3.6, 1.8, 4.0, 1.4],
                rx: [4.2, 5.1, 4.5, 5.2, 4.2],
              }}
              transition={{ duration: 0.55, repeat: Infinity, ease: 'easeInOut' }}
            />
          ) : resolvedState === 'thinking' ? (
            <path
              d="M 55.5 70.2 Q 60 69 63.5 70"
              fill="none"
              stroke="#C22C5C"
              strokeWidth="1.9"
              strokeLinecap="round"
            />
          ) : resolvedState === 'task_completed' ? (
            <path
              d="M 52.5 68.5 Q 60 75.5 67.5 68.5"
              fill="#F472B6"
              fillOpacity="0.28"
              stroke="#C22C5C"
              strokeWidth="2.1"
              strokeLinecap="round"
            />
          ) : (
            <path
              d="M 53.5 69.2 Q 60 73.8 66.5 69.2"
              fill="none"
              stroke="#C22C5C"
              strokeWidth="2"
              strokeLinecap="round"
            />
          )}

          {/* Front Sculpted Hair Bangs & Side Sweeps */}
          <path
            d="M 32 54 C 31 31 44 17 60 17 C 76 17 89 31 88 54 C 84 41 75 34 65 32 C 57 38 46 39 32 54 Z"
            fill={`url(#hair-${uid})`}
          />
          {/* Left & Right Framing Locks */}
          <path
            d="M 32 45 C 28 60 28 80 35 93 C 38 80 37 64 36 52 Z"
            fill={`url(#hair-${uid})`}
          />
          <path
            d="M 88 45 C 92 60 92 80 85 93 C 82 80 83 64 84 52 Z"
            fill={`url(#hair-${uid})`}
          />

          {/* 3D Glossy Hair Specular Ribbon */}
          <path
            d="M 41 28 Q 60 21 79 29"
            fill="none"
            stroke={`url(#hairShine-${uid})`}
            strokeWidth="3.5"
            strokeLinecap="round"
          />

          {/* Naari Signature Lavender-Pink Lotus Hairpin */}
          <g transform="translate(79, 32) rotate(18)" filter={`url(#shadow-${uid})`}>
            <ellipse cx="0" cy="-4.2" rx="2.6" ry="5.2" fill={`url(#lotus-${uid})`} />
            <ellipse cx="-3.8" cy="-2" rx="2.3" ry="4.4" transform="rotate(-38)" fill="#F8D0DD" />
            <ellipse cx="3.8" cy="-2" rx="2.3" ry="4.4" transform="rotate(38)" fill="#D7C3F8" />
            <circle cx="0" cy="0" r="1.9" fill="#FFE652" stroke="#FFFFFF" strokeWidth="0.6" />
          </g>

          {/* Subtle Foreground Bindi / Forehead Pearl Glow */}
          <circle cx="60" cy="41.5" r="1.35" fill="#F8D0DD" stroke="#9E71EB" strokeWidth="0.4" />

          {/* Glass Medallion Top-Left Specular Arc */}
          <path
            d="M 22 30 A 48 48 0 0 1 75 12"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.45"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      </motion.div>
    </div>
  );
};
