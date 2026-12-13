import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        fuchsiaBoutique: '#B0125B',
        prune: '#1C1030',
        jaune: '#FFD23F'
      }
    }
  },
  plugins: []
};

export default config;
