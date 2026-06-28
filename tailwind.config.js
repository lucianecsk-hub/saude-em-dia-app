/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        sage: {
          50: '#f4f7f4',
          100: '#e6ede6',
          200: '#cddcce',
          300: '#a8c3aa',
          400: '#7ca480',
          500: '#5a8560',
          600: '#476a4d',
          700: '#3a553f',
          800: '#304534',
          900: '#28392c',
        },
        blush: {
          50: '#fdf4f4',
          100: '#fce8e8',
          200: '#fad4d4',
          300: '#f5b0b0',
          400: '#ed8080',
          500: '#e05656',
          600: '#cc3939',
          700: '#ab2d2d',
          800: '#8e2828',
          900: '#772727',
        },
        warm: {
          50: '#fdfaf4',
          100: '#faf3e4',
          200: '#f4e5c4',
          300: '#ead19a',
          400: '#ddb86d',
          500: '#d19f4d',
          600: '#bc8540',
          700: '#9c6a37',
          800: '#7e5531',
          900: '#67452b',
        },
        mist: {
          50: '#f5f7fa',
          100: '#eaeff5',
          200: '#d2dce9',
          300: '#adbfd6',
          400: '#839dbf',
          500: '#6280ab',
          600: '#4e6793',
          700: '#405378',
          800: '#384763',
          900: '#313d52',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Fraunces', 'Georgia', 'serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'pulse-gentle': 'pulseGentle 3s infinite',
      },
      keyframes: {
        fadeIn: { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
        slideUp: { '0%': { transform: 'translateY(20px)', opacity: 0 }, '100%': { transform: 'translateY(0)', opacity: 1 } },
        pulseGentle: { '0%, 100%': { opacity: 1 }, '50%': { opacity: 0.7 } },
      }
    },
  },
  plugins: [],
}
