/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        dark: {
          100: '#b0b0c8',
          200: '#8888a4',
          300: '#5a5a77',
          400: '#3a3a55',
          500: '#2a2a44',
          600: '#22223a',
          700: '#1a1a2e',
          800: '#12121a',
          900: '#0a0a0f',
        },
        accent: {
          blue: '#3b82f6',
          green: '#22c55e',
          purple: '#a855f7',
          orange: '#f97316',
          red: '#ef4444',
          cyan: '#06b6d4',
          yellow: '#eab308',
          pink: '#ec4899',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};
