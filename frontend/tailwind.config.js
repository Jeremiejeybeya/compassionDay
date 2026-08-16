/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        vellum: '#F5F1E6',
        vellumDark: '#EAE2D0',
        ink: '#211F1C',
        wine: '#6E2A34',
        wineDark: '#521F27',
        gold: '#AD8A4E',
        sage: '#586357'
      },
      fontFamily: {
        display: ['"Fraunces"', 'serif'],
        serif: ['"Source Serif 4"', 'serif'],
        sans: ['"Inter"', 'sans-serif']
      },
      backgroundImage: {
        ribbon: 'linear-gradient(180deg, #6E2A34 0%, #521F27 100%)'
      }
    }
  },
  plugins: []
}
