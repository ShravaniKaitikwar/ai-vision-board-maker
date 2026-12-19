/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Playfair Display"', '"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        script: ['"Caveat"', 'cursive'],
      },
      colors: {
        cream: {
          50: '#FDFBF7',
          100: '#F9F5EE',
          200: '#F2E9DD',
          300: '#E6D7C4',
        },
        blush: {
          50: '#FFF5F6',
          100: '#FDE8EC',
          200: '#F9D1DA',
          300: '#F2B2C2',
          400: '#E38BA2',
        },
        lavender: {
          50: '#F8F6FE',
          100: '#EFEAFB',
          200: '#DFD4F7',
          300: '#C8B5F0',
          400: '#AA8CE5',
        },
        sage: {
          50: '#F4F7F4',
          100: '#E4ECE5',
          200: '#CBDAC8',
          300: '#A9C2A6',
        },
        espresso: {
          700: '#5A4A42',
          800: '#3D312C',
          900: '#271F1C',
          950: '#191412',
        },
      },
      boxShadow: {
        soft: '0 8px 30px rgba(61, 49, 44, 0.06)',
        card: '0 12px 36px rgba(61, 49, 44, 0.08)',
        float: '0 20px 50px rgba(39, 31, 28, 0.14)',
      },
    },
  },
  plugins: [],
};
