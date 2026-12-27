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
        canvas: '#FFFBF7',
        plum: '#18121E',
        eggplant: '#241A2E',
        pearl: '#FFF9F5',
        lavender: '#F3ECFF',
        peach: '#FFEAD8',
        surface: {
          50: '#FFFDFB',
          100: '#F7EFFA',
          200: '#ECE0F2',
          300: '#DBC9E6',
        },
        ink: {
          900: '#18121E',
          700: '#3D2F4C',
          500: '#6C5B7D',
          400: '#9886AA',
        },
        violet: {
          brand: '#8B5CF6',
          deep: '#6D28D9',
        },
        magenta: {
          500: '#E83F6F',
          400: '#FB7185',
          100: '#FFE8EF',
        },
        gold: {
          500: '#FFBF00',
          400: '#FDBA74',
          100: '#FFF4DA',
        },
        coral: {
          500: '#E83F6F',
          400: '#FB7185',
          100: '#FFE8EF',
        },
        sky: {
          500: '#8B5CF6',
          400: '#A78BFA',
          100: '#F3ECFF',
        },
        mint: {
          500: '#E83F6F',
          400: '#FFBF00',
          100: '#FFE8EF',
        },
        sunny: {
          500: '#FFBF00',
          400: '#FDBA74',
          100: '#FFF4DA',
        },
      },
      fontFamily: {
        brand: ['"Fraunces"', 'Georgia', 'serif'],
        display: ['"Space Grotesk"', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'Menlo', 'Monaco', 'monospace'],
      },
      animation: {
        'float-slow': 'floatSlow 6.5s ease-in-out infinite',
        'float-reverse': 'floatReverse 7.5s ease-in-out infinite',
        'fade-in-up': 'fadeInUp 0.4s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        'hero-title-pop': 'heroTitlePop 0.55s 0s cubic-bezier(0.16, 1, 0.3, 1) both',
        'hero-tagline': 'heroFadeUp 0.5s 0.1s cubic-bezier(0.22, 1, 0.36, 1) both',
        'hero-controls': 'heroFadeUp 0.5s 0.18s cubic-bezier(0.22, 1, 0.36, 1) both',
        'ray-sweep': 'raySweep 1.3s cubic-bezier(0.16, 1, 0.3, 1) both',
        'ray-sweep-delayed': 'raySweep 1.5s 0.14s cubic-bezier(0.16, 1, 0.3, 1) both',
        'aurora-drift': 'auroraDrift 16s ease-in-out infinite alternate',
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
          '0%': { opacity: '0', transform: 'translateY(18px) scale(0.95)', filter: 'blur(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)', filter: 'blur(0)' },
        },
        heroFadeUp: {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        raySweep: {
          '0%': { opacity: '0', transform: 'translate3d(-4%, -6%, 0) scale(0.9)' },
          '60%': { opacity: '1' },
          '100%': { opacity: '1', transform: 'translate3d(0, 0, 0) scale(1)' },
        },
        auroraDrift: {
          '0%': { transform: 'translate3d(-2%, -1%, 0) scale(1)' },
          '100%': { transform: 'translate3d(2%, 2%, 0) scale(1.06)' },
        },
      },
    },
  },
  plugins: [],
};
