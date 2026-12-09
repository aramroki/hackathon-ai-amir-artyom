/** @type {import('tailwindcss').Config} */
// Единое место для цветов и шрифта: поменяй значения под макет.
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#0B1020',
        surface: '#151C35',
        field: '#1D2544',
        ink: '#F7F8FC',
        muted: '#A6B0C9',
        accent: '#6C5CE7',
        accentSoft: 'rgba(108, 92, 231, 0.18)',
        edge: '#2A3358',
        danger: '#FF6B6B',
        ok: '#4ADE80',
      },
      fontFamily: {
        sans: ['Inter', 'Segoe UI', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
