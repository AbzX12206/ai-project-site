/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter Variable"', 'Inter', 'system-ui', '-apple-system', '"Segoe UI"', 'Roboto', 'Arial', 'sans-serif'],
        serif: ['"Noto Serif Display Variable"', '"Noto Serif Display"', 'Georgia', '"Times New Roman"', 'serif'],
      },
      colors: {
        // Canvas (obsidian / midnight slate). Token kept as `sand` so existing layout classes map 1:1.
        sand: { DEFAULT: '#0B0F14', 2: '#111720', 3: '#18202C' },
        night: { DEFAULT: '#070A0E', 2: '#0B0F14' },
        surface: { DEFAULT: 'rgba(20, 27, 38, 0.72)', solid: '#141B26', hi: 'rgba(30, 40, 56, 0.78)' },
        // Text scale (light on dark)
        ink: { DEFAULT: '#F3F5F8', 2: '#9AA6B8', 3: '#64748B', 4: '#4B5567' },
        line: { DEFAULT: 'rgba(255, 255, 255, 0.08)', strong: 'rgba(255, 255, 255, 0.16)' },
        teal: { DEFAULT: '#14B8A6', deep: '#0D9488', soft: 'rgba(20, 184, 166, 0.14)', bright: '#5EEAD4' },
        ochre: { DEFAULT: '#F59E0B', deep: '#FBBF24', hover: '#D97706', soft: 'rgba(245, 158, 11, 0.14)' },
        rose: { DEFAULT: '#F87171', soft: 'rgba(248, 113, 113, 0.12)' },
      },
      maxWidth: { page: '1320px' },
      letterSpacing: { display: '-0.02em' },
      boxShadow: {
        glow: '0 0 0 1px rgba(20, 184, 166, 0.4), 0 18px 50px -18px rgba(20, 184, 166, 0.35)',
        float: '0 24px 60px -20px rgba(0, 0, 0, 0.65)',
      },
    },
  },
  plugins: [],
};
