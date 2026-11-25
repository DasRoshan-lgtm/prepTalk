/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#F45A0A',
          50: '#FFF7ED',
          100: '#FFEDD5',
          200: '#FED7AA',
          300: '#FDBA74',
          400: '#FB923C',
          500: '#F45A0A',
          600: '#DC4E06',
          700: '#B83E02',
          800: '#943101',
          900: '#752601',
          950: '#431407',
        },
        orange: {
          50: '#FFF7ED',
          100: '#FFEDD5',
          200: '#FED7AA',
          300: '#FDBA74',
          400: '#FB923C',
          500: '#F45A0A',
          600: '#DC4E06',
          700: '#B83E02',
          800: '#943101',
          900: '#752601',
          950: '#431407',
          DEFAULT: '#F45A0A',
        },
        'deep-black': '#0A0A0A',
        surface: {
          light: '#FAF8F5',
          cream: '#F5F2EB',
          warm: '#F4EFE6',
          dark: '#0A0A0A',
          card: '#121212',
          elevated: '#18181B'
        },
        sidebar: '#0A0A0A',
        border: {
          subtle: '#E7E5E4',
          dark: '#262626'
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', '-apple-system', 'sans-serif'],
        serif: ['"Newsreader"', 'Georgia', 'serif'],
      },
      spacing: {
        '4.5': '1.125rem',
        '5.5': '1.375rem',
      },
      boxShadow: {
        'subtle': '0 1px 2px 0 rgba(0, 0, 0, 0.04)',
        'card': '0 1px 3px 0 rgba(0, 0, 0, 0.05), 0 1px 2px -1px rgba(0, 0, 0, 0.05)',
        'card-hover': '0 10px 25px -4px rgba(0, 0, 0, 0.08), 0 4px 6px -2px rgba(0, 0, 0, 0.04)',
        'elevated': '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
      }
    },
  },
  plugins: [],
}
