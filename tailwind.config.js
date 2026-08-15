/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  corePlugins: {
    preflight: false,
  },
  theme: {
    extend: {
      colors: {
        admin: {
          bg: '#0b0d12',
          panel: '#131722',
          panel2: '#171c29',
          border: '#232a3b',
          text: '#e8ebf3',
          muted: '#9aa3b5',
          accent: '#ff2d2d',
          accent2: '#ff8a3d',
          green: '#22c55e',
        },
      },
      fontFamily: {
        admin: ['Outfit', 'Poppins', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};