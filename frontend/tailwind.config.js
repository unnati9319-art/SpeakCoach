/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: '#F8F4F9',
        plum: '#18121E',
        eggplant: '#261C2E',
        pearl: '#F8F4F9',
        surface: {
          50: '#FAF7FC',
          100: '#F1EAF5',
          200: '#E5DCEB',
          300: '#D4C7DD',
        },
        ink: {
          900: '#18121E',
          700: '#3B2E46',
          500: '#6D5E79',
          400: '#9B8CA8',
        },
        // Sunset Gold & Magenta palette
        magenta: {
          500: '#E83F6F',
          400: '#F15B84',
          100: '#FCE7EE',
        },
        gold: {
          500: '#FFBF00',
          400: '#FFD038',
          100: '#FFF6D6',
        },
        coral: {
          500: '#E83F6F',
          400: '#F15B84',
          100: '#FCE7EE',
        },
        sky: {
          500: '#FFBF00',
          400: '#FFD038',
          100: '#FFF6D6',
        },
        mint: {
          500: '#E83F6F',
          400: '#FFBF00',
          100: '#FCE7EE',
        },
        sunny: {
          500: '#FFBF00',
          400: '#FFD038',
          100: '#FFF6D6',
        },
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        royal: ['"Playfair Display"', 'Georgia', '"Times New Roman"', 'serif'],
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
          '100%': { opacity: '1', transform: 'translate3d(0, 0, 0) scale(1)' },
        },
      },
    },
  },
  plugins: [],
};
