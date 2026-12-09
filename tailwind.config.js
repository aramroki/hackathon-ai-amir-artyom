/** @type {import('tailwindcss').Config} */
// Дизайн-токены дизайнера (светлая тема, зелёный бренд) + легаси-имена
// (canvas/surface/field/ink/muted/accent/edge/ok) как алиасы на ту же палитру,
// чтобы существующие компоненты не пришлось переписывать.
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Легаси-токены (значения из макета дизайнера)
        canvas: '#F6F8F6',
        surface: '#FFFFFF',
        field: '#F6F8F6',
        ink: '#0F172A',
        muted: '#64748B',
        accent: '#16A34A',
        accentSoft: '#DCFCE7',
        edge: '#E8EEE9',
        ok: '#16A34A',
        // Токены дизайнера
        brand: {
          DEFAULT: '#22C55E',
          dark: '#16A34A',
          soft: '#DCFCE7',
          tint: '#F0FDF4',
        },
        pastel: {
          mint: '#E3F6E8',
          lemon: '#FFF4CC',
          peach: '#FFE6D5',
          sky: '#DFF0FF',
          lilac: '#EDE5FF',
        },
        danger: { DEFAULT: '#EF4444', soft: '#FEF2F2' },
        inkMuted: '#64748B',
        inkFaint: '#94A3B8',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      fontSize: {
        display: ['32px', { lineHeight: '38px', letterSpacing: '-0.02em', fontWeight: '800' }],
        title: ['20px', { lineHeight: '28px', letterSpacing: '-0.01em', fontWeight: '700' }],
        body: ['16px', { lineHeight: '24px' }],
        caption: ['13px', { lineHeight: '18px' }],
      },
      borderRadius: {
        card: '28px',
        field: '20px',
        chip: '16px',
      },
      boxShadow: {
        soft: '0 8px 24px -8px rgba(15, 23, 42, 0.10)',
        card: '0 2px 6px rgba(15, 23, 42, 0.04), 0 12px 32px -12px rgba(15, 23, 42, 0.12)',
        brand: '0 12px 24px -8px rgba(34, 197, 94, 0.55)',
      },
      maxWidth: { app: '390px' },
      keyframes: {
        rise: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        bounceDot: {
          '0%, 80%, 100%': { transform: 'scale(0.6)', opacity: '0.5' },
          '40%': { transform: 'scale(1)', opacity: '1' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      animation: {
        rise: 'rise 0.4s ease-out both',
        dot: 'bounceDot 1.2s infinite ease-in-out',
        shimmer: 'shimmer 1.6s infinite linear',
      },
    },
  },
  plugins: [],
}
