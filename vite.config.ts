import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import basicSsl from "@vitejs/plugin-basic-ssl";

// https://vite.dev/config/
export default defineConfig({
  plugins: process.env.NODE_ENV === 'development' ? [react(), basicSsl()] : [react()],
  base: process.env.VITE_BASE_PATH || "/",
  server: {
    host: true, // Exponer en la red local
    port: 5173,
    headers: {
      // Headers para permitir autoplay con sonido
      'Permissions-Policy': 'autoplay=(self), fullscreen=(self)',
      'Feature-Policy': 'autoplay *',
    }
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom'],
          'pdf-vendor': ['react-pdf', 'pdfjs-dist'],
          'youtube-vendor': ['react-youtube'],
        }
      }
    }
  }
});
