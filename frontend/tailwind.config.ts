import type { Config } from 'tailwindcss';

const config: Config = {
  // Only enable dark mode when the 'dark' class is on the <html> element —
  // we toggle this programmatically with ThemeToggle, persisted to localStorage
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Design system tokens — match the CSS variables in index.css
        accent: {
          DEFAULT: '#6366f1',
          hover: '#4f46e5',
        },
        // Genre accent colors for book card left borders
        genre: {
          fiction: '#6366f1',      // indigo
          technology: '#06b6d4',   // cyan
          science: '#10b981',      // emerald
          history: '#f59e0b',      // amber
          biography: '#f97316',    // orange
          mystery: '#a855f7',      // purple
          fantasy: '#ec4899',      // pink
          nonFiction: '#64748b',   // slate
        },
      },
      fontFamily: {
        // Inter for body text, JetBrains Mono for ISBNs and IDs
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        card: '8px',
        input: '6px',
        badge: '4px',
      },
      transitionDuration: {
        DEFAULT: '150ms',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(4px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      animation: {
        fadeIn: 'fadeIn 150ms ease forwards',
        slideUp: 'slideUp 200ms ease forwards',
        shimmer: 'shimmer 1.5s infinite linear',
      },
    },
  },
  plugins: [],
};

export default config;
