import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { resolve } from 'path';

// Builds the three UI surfaces (popup, library dashboard, quick-save window)
// as a standard multi-page Vite app. Background + content scripts are built
// separately (see vite.background.config.ts / vite.content.config.ts) because
// they have different module/format requirements for a Chrome MV3 extension.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        popup: resolve(__dirname, 'popup.html'),
        library: resolve(__dirname, 'library.html'),
        quicksave: resolve(__dirname, 'quicksave.html'),
      },
      output: {
        entryFileNames: 'assets/[name].js',
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name][extname]',
      },
    },
  },
});
