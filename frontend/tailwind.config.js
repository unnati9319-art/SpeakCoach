/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Authentic Raycast grey & obsidian surface ramp
        dark: {
          900: '#07080a',
          800: '#0c0d0f',
          700: '#111214',
          600: '#1b1c1e',
          500: '#2f3031',
          400: '#434345',
          border: 'rgba(255, 255, 255, 0.08)',
        },
        // Signature Raycast coral-red accent (--red-dark)
        primary: {
          600: '#e5484d',
          500: '#ff6363',
          400: '#ff8585',
          200: '#ffcdcd',
          glow: 'rgba(255, 99, 99, 0.45)',
        },
        // Raycast sky blue accent (--blue-dark)
        secondary: {
          500: '#56c2ff',
          400: '#8cd6ff',
          glow: 'rgba(86, 194, 255, 0.4)',
        },
        // Raycast semantic emerald & grey text tokens
        mint: {
          400: '#59d499',
        },
        raygrey: {
          50: '#e6e6e6',
          100: '#cdcece',
          200: '#9c9c9d',
          300: '#6a6b6c',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Menlo', 'Monaco', 'monospace'],
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'pulse-glow': 'pulse-glow 2.4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-in-up': 'fadeInUp 0.55s cubic-bezier(0.23, 1, 0.32, 1) forwards',
        'hero-title-pop': 'heroTitlePop 0.9s 0.45s cubic-bezier(0.16, 1, 0.3, 1) both',
        'hero-tagline': 'heroFadeUp 0.85s 0.9s cubic-bezier(0.23, 1, 0.32, 1) both',
        'hero-controls': 'heroFadeUp 0.85s 1.25s cubic-bezier(0.23, 1, 0.32, 1) both',
        'ray-sweep': 'raySweep 1.35s cubic-bezier(0.16, 1, 0.3, 1) both',
        'ray-sweep-delayed': 'raySweep 1.5s 0.18s cubic-bezier(0.16, 1, 0.3, 1) both',
        'ray-breathe': 'rayBreathe 7s 1.4s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        'pulse-glow': {
          '0%, 100%': { opacity: 1, transform: 'scale(1)' },
          '50%': { opacity: 0.82, transform: 'scale(1.03)' },
        },
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        heroTitlePop: {
          '0%': { opacity: '0', transform: 'translateY(24px) scale(0.92)', filter: 'blur(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)', filter: 'blur(0)' },
        },
        heroFadeUp: {
          '0%': { opacity: '0', transform: 'translateY(18px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        raySweep: {
          '0%': { opacity: '0', transform: 'translate3d(-6%, -10%, 0) scale(0.86)' },
          '60%': { opacity: '1' },
          '100%': { opacity: '0.95', transform: 'translate3d(0, 0, 0) scale(1)' },
        },
        rayBreathe: {
          '0%, 100%': { opacity: '0.88', transform: 'scale(1)' },
          '50%': { opacity: '1', transform: 'scale(1.04)' },
        },
      },
    },
  },
  plugins: [],
};
