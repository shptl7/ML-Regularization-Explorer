/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // "Editorial Topographic" palette
        paper: '#F6F2EA',
        card: '#FFFFFF',
        ink: '#23201C',
        'ink-soft': '#5A554C',
        line: '#E2DCCF',
        contour: {
          green: '#7A9B76',
          sand: '#B8A56B',
        },
        ridge: '#C46A4A',
        depth: '#2E4057',
        accent: '#E65A2A',
        grid: 'rgba(46,64,87,0.10)',

        // Remap `white` -> ink so the app's ~150 `text-white` headings become
        // ink on cream automatically (there are no solid `bg-white` usages).
        white: '#23201C',

        // Remap the legacy dark scale onto light, map-paper neutrals so existing
        // `bg-dark-700` cards / `text-dark-200` labels retheme without per-file edits.
        dark: {
          100: '#23201C', // near-primary text -> ink
          200: '#5A554C', // secondary text   -> ink-soft
          300: '#6E685C', // tertiary text
          400: '#9A9384', // muted
          500: '#D8D0BF', // faint fills
          600: '#E2DCCF', // hairline / track / tag -> line
          700: '#FFFFFF', // input / card fill -> card
          800: '#EFE9DD', // subtle panel
          900: '#F6F2EA', // page background -> paper
        },
      },
      fontFamily: {
        display: ['Fraunces', 'ui-serif', 'Georgia', 'Cambria', 'serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
    },
  },
  plugins: [],
};
