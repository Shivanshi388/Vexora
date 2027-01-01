/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        vx: {
          canvas: '#151311',
          surface: '#1F1B18',
          card: '#28231F',
          sand: '#302A24',
          taupe: '#4B4138',
          brass: '#EBC899',
          bronze: '#DF8B4D',
          'bronze-dark': '#F09D60',
          espresso: '#0E0C0B',
          'espresso-soft': '#1B1815',
          ink: '#F5EFE6',
          muted: '#B4A89A',
          border: '#37302A',
          sage: '#5BC289',
          amber: '#ECA54B',
          alert: '#EB6A5E',
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', 'serif'],
        sans: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        editorial: '0 24px 60px -20px rgba(0, 0, 0, 0.65)',
        card: '0 14px 32px -18px rgba(0, 0, 0, 0.55)',
        glow: '0 14px 38px -12px rgba(223, 139, 77, 0.36)',
      },
    },
  },
  plugins: [],
};
