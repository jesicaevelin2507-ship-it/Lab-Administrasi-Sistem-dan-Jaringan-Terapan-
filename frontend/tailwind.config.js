/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        daloka: {
          50: '#eff6ff',
          100: '#dbeafe',
          500: '#0284c7',
          600: '#0369a1',
          700: '#075985',
          800: '#0c4a6e',
          900: '#082f49',
          accent: '#f97316',
          'accent-hover': '#ea580c'
        }
      }
    },
  },
  plugins: [],
}

