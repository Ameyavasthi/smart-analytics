/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#020817',
          900: '#050d1f',
          800: '#091428',
          700: '#0f1f3d',
          600: '#162952',
          500: '#1e3a6e',
        },
        cyan: {
          DEFAULT: '#00b4d8',
          400: '#22d3ee',
          500: '#06b6d4',
          600: '#0891b2',
        },
        data: {
          green: '#10b981',
          amber: '#f59e0b',
          red: '#ef4444',
          purple: '#8b5cf6',
          blue: '#3b82f6',
          pink: '#ec4899',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"DM Mono"', '"Fira Code"', 'monospace'],
        display: ['"Syne"', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
        'spin-slow': 'spin 3s linear infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 8px rgba(0, 180, 216, 0.3)' },
          '50%': { boxShadow: '0 0 24px rgba(0, 180, 216, 0.7)' },
        },
      },
      backgroundImage: {
        'grid-pattern':
          'linear-gradient(rgba(0,180,216,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(0,180,216,0.04) 1px, transparent 1px)',
        'radial-glow':
          'radial-gradient(ellipse at 50% 0%, rgba(0,180,216,0.12) 0%, transparent 60%)',
      },
      backgroundSize: {
        'grid-sm': '24px 24px',
      },
      boxShadow: {
        glow: '0 0 20px rgba(0, 180, 216, 0.25)',
        'glow-lg': '0 0 40px rgba(0, 180, 216, 0.3)',
        card: '0 4px 24px rgba(0,0,0,0.4)',
        inner: 'inset 0 1px 0 rgba(255,255,255,0.04)',
      },
    },
  },
  plugins: [],
}
