/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Outfit', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        display: ['Fraunces', 'Georgia', 'serif'],
      },
      colors: {
        // Muted Browns / Earth Tones
        'deep-earth': '#4A3B32',
        'muted-brown': '#7C6A58',
        'warm-taupe': '#A4907C',
        'sand': '#C8B6A6',
        'cream': '#F3EEEA',

        // Pastel Colors
        'pastel-sage': '#C5D3C2',
        'pastel-sage-dark': '#8BAA8A',
        'pastel-blush': '#E8D7D1',
        'pastel-blush-dark': '#C9A89E',
        'pastel-sky': '#D6E4ED',
        'pastel-sky-dark': '#8FB4C9',
        'pastel-butter': '#F7EBE1',
        'pastel-lavender': '#E2D9E8',
        'pastel-amber': '#FBE9CC',
        'pastel-amber-dark': '#D9A75F',

        // Accent
        'accent-amber': '#D97706',
        'accent-amber-light': '#FBBF24',
        'accent-rose': '#C97A85',
        'accent-rose-light': '#E2A0AA',
      },
      boxShadow: {
        'sticker': '0 4px 10px -2px rgba(74, 59, 50, 0.12), 0 2px 6px -1px rgba(74, 59, 50, 0.08)',
        'sticker-lg': '0 8px 20px -4px rgba(74, 59, 50, 0.15), 0 4px 10px -2px rgba(74, 59, 50, 0.1)',
        'card-soft': '0 10px 30px -8px rgba(74, 59, 50, 0.08), 0 4px 12px -4px rgba(74, 59, 50, 0.06)',
        'card-warm': '0 8px 25px -5px rgba(74, 59, 50, 0.1), 0 6px 12px -6px rgba(74, 59, 50, 0.08)',
        'inner-warm': 'inset 0 2px 8px -2px rgba(74, 59, 50, 0.06)',
      },
      borderRadius: {
        'sticker': '1.5rem',
        '2xl': '1.25rem',
      },
      keyframes: {
        'fade-in-slide': {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};
