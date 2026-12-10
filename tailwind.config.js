/** @type {import('tailwindcss').Config} */
// Дизайн-токены: светлая тема и зелёный бренд сохранены, но палитра,
// типографика и тени доработаны. Легаси-имена (canvas/surface/field/ink/
// muted/accent/edge/ok) оставлены алиасами, чтобы компоненты не ломать.
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Легаси-токены
        canvas: '#F3F6F1',
        surface: '#FFFFFF',
        field: '#EEF3EE',
        ink: '#101828',
        muted: '#667085',
        accent: '#129A4A',
        accentSoft: '#DCFCE7',
        edge: '#E3EAE4',
        ok: '#129A4A',
        // Токены бренда
        brand: {
          DEFAULT: '#22C55E',
          dark: '#129A4A',
          deep: '#0C6B33',
          soft: '#DCFCE7',
          tint: '#F0FDF4',
        },
        pastel: {
          mint: '#DFF5E6',
          lemon: '#FFF1C7',
          peach: '#FFE6D5',
          sky: '#DFF0FF',
          lilac: '#EDE5FF',
        },
        danger: { DEFAULT: '#E5484D', soft: '#FEF3F2' },
        inkMuted: '#667085',
        inkFaint: '#98A2B3',
      },
      fontFamily: {
        sans: ['Manrope', '"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        display: ['Unbounded', 'Manrope', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        display: ['32px', { lineHeight: '38px', letterSpacing: '-0.02em', fontWeight: '800' }],
        title: ['20px', { lineHeight: '28px', letterSpacing: '-0.01em', fontWeight: '700' }],
        body: ['16px', { lineHeight: '24px' }],
        caption: ['13px', { lineHeight: '18px' }],
        eyebrow: ['11px', { lineHeight: '16px', letterSpacing: '0.08em', fontWeight: '800' }],
      },
      borderRadius: {
        card: '28px',
        field: '20px',
        chip: '16px',
      },
      boxShadow: {
        soft: '0 8px 24px -8px rgba(16, 24, 40, 0.12)',
        card: '0 1px 2px rgba(16, 24, 40, 0.05), 0 12px 32px -16px rgba(16, 24, 40, 0.14)',
        pop: '0 16px 40px -12px rgba(16, 24, 40, 0.18)',
        brand: '0 12px 24px -8px rgba(34, 197, 94, 0.55)',
        tabbar: '0 12px 32px -8px rgba(16, 24, 40, 0.22)',
      },
      maxWidth: {
        app: '390px',
        wide: '1240px',
      },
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
        floaty: {
          '0%, 100%': { transform: 'translateY(-50%) rotate(3deg)' },
          '50%': { transform: 'translateY(calc(-50% - 8px)) rotate(3deg)' },
        },
      },
      animation: {
        rise: 'rise 0.4s ease-out both',
        dot: 'bounceDot 1.2s infinite ease-in-out',
        shimmer: 'shimmer 1.6s infinite linear',
        floaty: 'floaty 5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
