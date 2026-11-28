import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

const apiProxy = { '/api': `http://127.0.0.1:${process.env.PORT ?? 4311}` };

export default defineConfig({
  plugins: [react()],
  server: { proxy: apiProxy },
  preview: { proxy: apiProxy },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.{test,spec}.{js,jsx,ts,tsx}'],
  },
});
