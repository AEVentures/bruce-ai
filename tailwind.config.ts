import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Marcellus', 'serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif']
      },
      colors: {
        midnight: '#07111f',
        deepsea: '#0b2740',
        fiixxgold: '#d6ae64',
        champagne: '#f3dfb4',
        iceblue: '#bfe7ff'
      },
      boxShadow: {
        aura: '0 24px 90px rgba(7, 17, 31, 0.42)',
        gold: '0 0 42px rgba(214, 174, 100, 0.22)'
      }
    }
  },
  plugins: []
} satisfies Config;
