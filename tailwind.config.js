/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter Variable"', 'Inter', 'system-ui', '-apple-system', '"Segoe UI"', 'Roboto', 'Arial', 'sans-serif'],
        mono: ['"JetBrains Mono Variable"', '"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      colors: {
        canvas: '#F1EFEA',
        paper: '#F8F7F3',
        sunk: '#E8E5DE',
        ink: { DEFAULT: '#111318', 2: '#3A3D45', 3: '#6B6E76', 4: '#9A9CA1' },
        rule: { DEFAULT: '#D8D4CA', strong: '#B8B1A3' },
        accent: { DEFAULT: '#0F5C4C', deep: '#0A4338', soft: '#DCE7E2', line: '#7FA89C' },
        amber: { DEFAULT: '#B45309', soft: '#F3E6D6' },
        crimson: { DEFAULT: '#9F1239', soft: '#F1DDE1' },
        code: '#16181D',
      },
      maxWidth: { page: '1320px' },
      letterSpacing: { display: '-0.028em' },
    },
  },
  plugins: [],
};
