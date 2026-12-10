import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: process.env.VITE_BASE_URL ?? '/bruce-ai/',
  build: {
    sourcemap: true,
    target: 'es2022'
  }
});
