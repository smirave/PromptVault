import { defineConfig } from 'vite';
import { resolve } from 'path';

// Content scripts declared in manifest.json cannot be loaded as ES modules,
// so this is bundled as a single self-contained IIFE with no external chunks.
export default defineConfig({
  build: {
    outDir: 'dist',
    emptyOutDir: false,
    lib: {
      entry: resolve(__dirname, 'src/content/index.ts'),
      formats: ['iife'],
      name: 'PromptVaultContent',
      fileName: () => 'content.js',
    },
    rollupOptions: {
      output: {
        entryFileNames: 'content.js',
        extend: true,
      },
    },
  },
});
