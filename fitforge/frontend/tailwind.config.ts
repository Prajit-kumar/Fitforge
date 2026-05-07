import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./src/**/*.{ts,tsx,js,jsx,mdx}'],
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: '#0B0F19',
          soft: '#111827',
          card: '#1F2937',
        },
        brand: {
          emerald: '#10B981',
          cyan: '#06B6D4',
          indigo: '#6366F1',
          neon: '#39FF88',
          sky: '#38BDF8',
        },
      },
      fontFamily: {
        sans: ['Inter', 'Geist', 'Poppins', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'gradient-brand':
          'linear-gradient(135deg, rgba(16,185,129,0.18) 0%, rgba(99,102,241,0.18) 50%, rgba(6,182,212,0.18) 100%)',
        'gradient-glow':
          'radial-gradient(800px circle at 0% 0%, rgba(16,185,129,0.10), transparent 40%), radial-gradient(700px circle at 100% 0%, rgba(99,102,241,0.10), transparent 50%)',
      },
      boxShadow: {
        glass: '0 1px 0 0 rgba(255,255,255,0.05) inset, 0 1px 30px rgba(0,0,0,0.35)',
        glow: '0 0 0 1px rgba(255,255,255,0.06), 0 12px 40px rgba(16,185,129,0.18)',
      },
      borderRadius: {
        xl2: '1.25rem',
      },
      keyframes: {
        pulseSoft: {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.85', transform: 'scale(1.04)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      animation: {
        pulseSoft: 'pulseSoft 1.6s ease-in-out infinite',
        shimmer: 'shimmer 1.6s linear infinite',
      },
    },
  },
  plugins: [],
};
export default config;
