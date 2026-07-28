/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./client/index.html', './client/src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Сине-белая гамма как в инфографике таклифа
        brand: {
          50: '#eef4fb',
          100: '#d8e6f6',
          200: '#b3cdec',
          300: '#82abdd',
          400: '#4f83c9',
          500: '#2f63b0',
          600: '#1f4c93',
          700: '#1a3d75',
          800: '#173257',
          900: '#0f213a'
        }
      }
    }
  },
  plugins: []
}
