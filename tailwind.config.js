/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        lilac: '#F5F0FF',
        cream: '#FFFAF5',
        carnival: {
          purple: '#7C3AED',
          violet: '#9333EA',
          magenta: '#EC4899',
          coral: '#FB7185',
          peach: '#FDBA74',
          gold: '#FBBF24',
          teal: '#14B8A6',
          cyan: '#22D3EE',
          midnight: '#2E1065',
        },
      },
      fontFamily: {
        display: ['Poppins', 'Playfair Display', 'sans-serif'],
        heading: ['Poppins', 'sans-serif'],
        serifDisplay: ['Playfair Display', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        'sunset-glow': '0 12px 34px rgba(124, 58, 237, 0.16), 0 4px 16px rgba(236, 72, 153, 0.14)',
      },
    },
  },
  plugins: [],
};
