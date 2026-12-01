/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#10121a',
        panel: '#171a25',
        violet: '#8b8cfb',
        mint: '#47dfb5',
        amber: '#f3bb68',
        coral: '#f17b75',
      },
    },
  },
  plugins: [],
}
