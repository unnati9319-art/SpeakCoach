/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: '#ffffff',
        surface: {
          50: '#fafafa',
          100: '#f5f5f7',
          200: '#ededf0',
          300: '#e2e2e7',
        },
        ink: {
          900: '#18181b',
          700: '#3f3f46',
          500: '#71717a',
          400: '#a1a1aa',
        },
        // Friendly Family-inspired accent palette
        coral: {
          500: '#ff5a36',
          400: '#ff7a59',
          100: '#fff1ed',
        },
        sky: {
          500: '#1da1f2',
          400: '#38bdf8',
          100: '#eef8ff',
        },
        mint: {
          500: '#16c775',
          400: '#22d984',
          100: '#ecfdf3',
        },
        sunny: {
          500: '#f59e0b',
          400: '#fbbf24',
          100: '#fffbeb',
        },
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'Menlo', 'Monaco', 'monospace'],
      },
      animation: {
        'float-slow': 'floatSlow 6.5s ease-in-out infinite',
        'float-reverse': 'floatReverse 7.5s ease-in-out infinite',
        'fade-in-up': 'fadeInUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        'hero-title-pop': 'heroTitlePop 0.9s 0.4s cubic-bezier(0.16, 1, 0.3, 1) both',
        'hero-tagline': 'heroFadeUp 0.85s 0.85s cubic-bezier(0.22, 1, 0.36, 1) both',
        'hero-controls': 'heroFadeUp 0.85s 1.2s cubic-bezier(0.22, 1, 0.36, 1) both',
        'ray-sweep': 'raySweep 1.3s cubic-bezier(0.16, 1, 0.3, 1) both',
        'ray-sweep-delayed': 'raySweep 1.5s 0.16s cubic-bezier(0.16, 1, 0.3, 1) both',
      },
      keyframes: {
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '50%': { transform: 'translateY(-10px) rotate(2deg)' },
        },
        floatReverse: {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '50%': { transform: 'translateY(9px) rotate(-2deg)' },
        },
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        heroTitlePop: {
          '0%': { opacity: '0', transform: 'translateY(22px) scale(0.92)', filter: 'blur(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)', filter: 'blur(0)' },
        },
        heroFadeUp: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        raySweep: {
          '0%': { opacity: '0', transform: 'translate3d(-5%, -8%, 0) scale(0.88)' },
          '60%': { opacity: '1' },
          '100%': { opacity: '0.9', transform: 'translate3d(0, 0, 0) scale(1)' },
        },
      },
    },
  },
  plugins: [],
};
