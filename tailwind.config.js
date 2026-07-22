/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Muted Browns
        'deep-earth': '#4A3B32',
        'muted-brown': '#7C6A58',
        'warm-taupe': '#A4907C',
        'sand': '#C8B6A6',
        'cream': '#F3EEEA',
        
        // Pastel Colors
        'pastel-sage': '#C5D3C2',
        'pastel-blush': '#E8D7D1',
        'pastel-sky': '#D6E4ED',
        'pastel-butter': '#F7EBE1',
        'pastel-lavender': '#E2D9E8',
      },
      boxShadow: {
        'sticker': '0 4px 6px -1px rgba(74, 59, 50, 0.1), 0 2px 4px -1px rgba(74, 59, 50, 0.06)',
        'card-soft': '0 10px 25px -5px rgba(74, 59, 50, 0.05), 0 8px 10px -6px rgba(74, 59, 50, 0.05)',
      },
      borderRadius: {
        'sticker': '1.5rem',
      },
    },
  },
  plugins: [],
};