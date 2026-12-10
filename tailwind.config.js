/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        terra: {
          dark: '#0D1B17',
          darker: '#091310',
          light: '#F7F5F0',
          amber: '#F59E0B',
          green: '#15803D',
        }
      }
    },
  },
  plugins: [],
};