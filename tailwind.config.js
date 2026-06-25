/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        parchment: '#FDFBF7',
        'parchment-dark': '#F5F0E8',
        olive: {
          DEFAULT: '#4A5D4E',
          light: '#6B7C63',
          muted: '#8B9E6E',
        },
        terracotta: '#A0522D',
        amber: {
          warm: '#C8A96E',
          light: 'rgba(200,169,110,0.15)',
        },
        ink: '#2D2D2D',
        'ink-muted': '#6B6B6B',
      },
      fontFamily: {
        serif: ['Lora', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'verse': ['1.0625rem', { lineHeight: '1.75' }],
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.25rem',
      },
      animation: {
        'fade-up': 'fadeUp 0.4s ease both',
        'scale-in': 'scaleIn 0.3s ease both',
        'confetti-fall': 'confettiFall 2.5s ease-in forwards',
        'check-pop': 'checkPop 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)',
      },
      keyframes: {
        fadeUp: {
          from: { opacity: 0, transform: 'translateY(8px)' },
          to: { opacity: 1, transform: 'translateY(0)' },
        },
        scaleIn: {
          from: { opacity: 0, transform: 'scale(0.92)' },
          to: { opacity: 1, transform: 'scale(1)' },
        },
        confettiFall: {
          '0%': { transform: 'translateY(-20px) rotate(0deg)', opacity: 1 },
          '100%': { transform: 'translateY(110vh) rotate(720deg)', opacity: 0 },
        },
        checkPop: {
          '0%': { transform: 'scale(0.8)' },
          '60%': { transform: 'scale(1.08)' },
          '100%': { transform: 'scale(1)' },
        },
      },
    },
  },
  plugins: [],
}
