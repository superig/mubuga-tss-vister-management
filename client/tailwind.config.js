/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#f0f4fb',
          100: '#dfe7f6',
          200: '#c2d2ee',
          300: '#93afe0',
          400: '#5e85cd',
          500: '#3c64b6',
          600: '#2c4d99',
          700: '#273f7c',
          800: '#223563',
          900: '#182a4e',
          950: '#0d1a33',
        },
        gold: {
          50: '#fbf8ef',
          100: '#f4edd8',
          200: '#e9dab1',
          300: '#dbc181',
          400: '#cda955',
          500: '#c0953c',
          600: '#a97a30',
          700: '#8b5d2a',
          800: '#734b28',
          900: '#613f25',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px 0 rgb(15 23 42 / 0.04), 0 4px 16px -4px rgb(15 23 42 / 0.08)',
        lift: '0 12px 32px -8px rgb(15 23 42 / 0.18)',
      },
      keyframes: {
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'scale-in': {
          from: { opacity: '0', transform: 'translateY(8px) scale(0.98)' },
          to: { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        'slide-in': {
          from: { opacity: '0', transform: 'translateX(24px)' },
          to: { opacity: '1', transform: 'translateX(0)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 150ms ease-out',
        'scale-in': 'scale-in 180ms ease-out',
        'slide-in': 'slide-in 220ms ease-out',
      },
    },
  },
  plugins: [],
};
