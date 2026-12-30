/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        naari: {
          // DOMINANT COLOR: Premium Clinical Lavender
          lavender: {
            50: '#FAF8FE',
            100: '#F4EEFD',
            200: '#E9DEFB',
            300: '#D7C3F8',
            400: '#BD9EF3',
            500: '#9E71EB', // Core Brand Lavender
            600: '#834DE0', // Vibrant Action Lavender
            700: '#6C36CA', // Deep Clinical Lavender
            800: '#5525A6',
            900: '#3D157D',
            950: '#260B54',
          },
          // SUPPORTING COLOR: Elegant Pastel Blush Pink
          pink: {
            50: '#FDF4F7',
            100: '#FCE8EE',
            200: '#F8D0DD',
            300: '#F2A9C0',
            400: '#E8749B',
            500: '#DA4475',
            600: '#C22C5C',
          },
          blush: {
            50: '#FDF4F7',
            100: '#FCE8EE',
            200: '#F8D0DD',
            300: '#F2A9C0',
            400: '#E8749B',
            500: '#DA4475',
            600: '#C22C5C',
          },
          // SUPPORTING COLOR: Soft Butter Yellow
          butter: {
            50: '#FFFEF5',
            100: '#FFFDE5',
            200: '#FFF9BC',
            300: '#FFF28A',
            400: '#FFE652',
            500: '#F6D226',
            600: '#D9B114',
          },
          // SUPPORTING COLOR: Luxurious Warm Ivory
          ivory: {
            50: '#FDFAF5',
            100: '#FAF4EB',
            200: '#F3E9DA',
            300: '#E8D7BE',
            400: '#D6BE9B',
          },
          plum: {
            700: '#522452',
            800: '#3D183D',
            900: '#2A0D2A',
            950: '#1A061A',
          },
          rosegold: {
            100: '#FAEDE8',
            200: '#F4D8CF',
            300: '#E9B9AB',
            400: '#D79381',
            500: '#C16F5B',
          },
          sage: {
            50: '#F3F9F6',
            100: '#E4F2EC',
            500: '#368565',
            600: '#276C50',
          }
        }
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'soft-sm': '0 2px 10px rgba(131, 77, 224, 0.05)',
        'soft': '0 10px 30px -5px rgba(131, 77, 224, 0.09), 0 4px 15px rgba(218, 68, 117, 0.04)',
        'soft-lg': '0 20px 45px -10px rgba(131, 77, 224, 0.14), 0 8px 25px rgba(218, 68, 117, 0.06)',
        'glow-lavender': '0 0 30px rgba(158, 113, 235, 0.35)',
        'glow-pink': '0 0 25px rgba(218, 68, 117, 0.25)',
        'glow-butter': '0 0 25px rgba(246, 210, 38, 0.3)',
        'glass-lavender': '0 8px 32px 0 rgba(110, 54, 202, 0.08)',
      },
      animation: {
        'float-slow': 'float 6s ease-in-out infinite',
        'float-gentle': 'floatGentle 4.5s ease-in-out infinite',
        'pulse-subtle': 'pulseSubtle 4s ease-in-out infinite',
        'shimmer': 'shimmer 2.5s infinite linear',
        'spin-very-slow': 'spin 30s linear infinite',
        'orbit': 'orbit 20s linear infinite',
        'ambient-glow': 'ambientGlow 8s ease-in-out infinite alternate',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        floatGentle: {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '50%': { transform: 'translateY(-6px) rotate(1.5deg)' },
        },
        pulseSubtle: {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.9', transform: 'scale(1.02)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        ambientGlow: {
          '0%': { transform: 'translate(0px, 0px) scale(1)' },
          '100%': { transform: 'translate(20px, -20px) scale(1.08)' },
        }
      }
    },
  },
  plugins: [],
}
