import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    host: true,
    proxy: {
      '/api/invoices': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
      '/invoices': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      }
    }
  }
});
