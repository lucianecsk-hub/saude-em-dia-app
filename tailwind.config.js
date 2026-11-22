/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,ts,jsx,tsx,mdx}', './components/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        paper: '#F7FAF8',
        ink: { DEFAULT: '#1B2B26', soft: '#4A5B55' },
        brand: { DEFAULT: '#1F6F5C', dark: '#17594A', light: '#E3F0EC', line: '#CFE0DA' },
        ok: '#2E7D32',
        warn: '#B26A00',
        bad: '#B3261E',
      },
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
    },
  },
  plugins: [],
}
