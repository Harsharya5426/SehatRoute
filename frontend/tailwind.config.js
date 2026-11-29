/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        teal: {
          700: '#0F766E',
          800: '#115E59',
          900: '#134E4A',
        },
        mint: {
          50: '#F2FBF8',
          100: '#DDF5EE',
          200: '#B8EAD9',
        },
        saffron: {
          400: '#FBBF24',
          500: '#F59E0B',
          600: '#D97706',
        },
        surface: '#FFFFFF',
        background: '#F7FAF9',
        textDark: '#172B2A',
        muted: '#64748B',
      },
      borderRadius: {
        'card': '14px',
      }
    },
  },
  plugins: [],
}
