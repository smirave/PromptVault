import { defineConfig } from 'vite';
import { resolve } from 'path';

// MV3 background service workers can be loaded as ES modules, so we build
// this as a single ES entry with no code-splitting concerns (only one input).
export default defineConfig({
  build: {
    outDir: 'dist',
    emptyOutDir: false,
    lib: {
      entry: resolve(__dirname, 'src/background/index.ts'),
      formats: ['es'],
      fileName: () => 'background.js',
    },
    rollupOptions: {
      output: {
        entryFileNames: 'background.js',
      },
    },
  },
});
