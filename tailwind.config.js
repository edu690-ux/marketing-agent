/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#F8FAFC',
          100: '#F1F5F9',
          200: '#E2E8F0',
          300: '#CBD5E1',
          400: '#94A3B8',
          500: '#64748B',
          600: '#475569',
          700: '#334155',
          800: '#1E293B',
          900: '#0F172A',
          950: '#020617',
        },
        yt: {
          red: '#2563EB', // Eyes-friendly primary cobalt blue accent
          accent: '#3B82F6',
          darkRed: '#1D4ED8',
          black: '#09090B',
          darkBg: '#09090B',
          darkCard: '#141417',
          darkHover: '#1C1C21',
          darkBorder: '#27272A',
          lightBg: '#FAFAFA',
          lightCard: '#FFFFFF',
          lightHover: '#F4F4F5',
          lightBorder: '#E4E4E7',
          textMuted: '#71717A'
        }
      },
      fontFamily: {
        sans: ['"Pretendard"', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
