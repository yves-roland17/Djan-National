/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,ts}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
      },
      colors: { brand: '#2c3e50', whatsapp: { DEFAULT: '#25D366', dark: '#128C7E' } },
    },
  },
  plugins: [],
}
