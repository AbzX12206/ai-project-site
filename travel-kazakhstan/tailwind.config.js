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
        sand: { DEFAULT: '#FAF8F5', 2: '#F3EFE8', 3: '#ECE6DC' },
        ink: { DEFAULT: '#14181F', 2: '#3B4250', 3: '#6B7280', 4: '#9CA0A8' },
        line: { DEFAULT: '#E5E0D8', strong: '#CFC7BA' },
        teal: { DEFAULT: '#0E5A58', deep: '#0A4442', soft: '#E1ECEA', bright: '#6FB7B2' },
        ochre: { DEFAULT: '#C67D28', deep: '#A2641C', soft: '#F6EADB' },
        rose: { DEFAULT: '#A23B3B', soft: '#F5E3E1' },
      },
      maxWidth: { page: '1320px' },
      letterSpacing: { display: '-0.02em' },
    },
  },
  plugins: [],
};
