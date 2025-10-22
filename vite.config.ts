import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';
import { copyFileSync, mkdirSync, existsSync } from 'fs';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'copy-pdf-worker',
      configureServer() {
        const publicDir = resolve(__dirname, 'public');
        if (!existsSync(publicDir)) {
          mkdirSync(publicDir, { recursive: true });
        }

        const src = resolve(__dirname, 'node_modules/pdfjs-dist/build/pdf.worker.min.js');
        const dest = resolve(__dirname, 'public/pdf.worker.min.js');
        try {
          copyFileSync(src, dest);
          console.log('✓ PDF worker copied to public directory');
        } catch (err) {
          console.error('Failed to copy PDF worker:', err);
        }
      }
    }
  ],
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
  define: {
    global: 'globalThis',
  },
  resolve: {
    alias: {
      crypto: 'crypto-browserify',
      stream: 'stream-browserify',
      assert: 'assert',
      http: 'stream-http',
      https: 'https-browserify',
      os: 'os-browserify',
      url: 'url',
    },
  },
});
