/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          50: '#f1f6f3',
          100: '#dce5df',
          200: '#bad0c3',
          300: '#8fb19e',
          400: '#5d8b72',
          500: '#3a6c53',
          600: '#275740',
          700: '#1b4d3e',
          800: '#143d2b',
          900: '#0d291d',
        },
        ivory: {
          50: '#fcfbf8',
          100: '#f8f6f0',
          200: '#f0ece1',
          300: '#e3dccb',
        },
        sage: {
          50: '#f3f6f4',
          100: '#e6ede8',
          200: '#d1ded5',
          300: '#b3c7b9',
          400: '#8aa693',
          500: '#65846f',
        },
        mustard: {
          50: '#fdf8ec',
          100: '#f9edcd',
          200: '#f2d996',
          300: '#e7c05d',
          400: '#d4a037',
          500: '#b98322',
          600: '#96651b',
        },
        charcoal: {
          700: '#3b443e',
          800: '#2a332e',
          900: '#1b221e',
        },
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'Noto Sans Devanagari', 'system-ui', 'sans-serif'],
        display: ['Fraunces', 'Georgia', 'Noto Sans Devanagari', 'serif'],
      },
      boxShadow: {
        soft: '0 2px 12px -2px rgba(20, 61, 43, 0.06), 0 1px 3px rgba(20, 61, 43, 0.04)',
        card: '0 4px 20px -4px rgba(20, 61, 43, 0.08), 0 1px 4px rgba(20, 61, 43, 0.04)',
        elevated: '0 12px 32px -8px rgba(20, 61, 43, 0.14), 0 2px 6px rgba(20, 61, 43, 0.05)',
      },
    },
  },
  plugins: [],
};
