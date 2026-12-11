import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        review: fileURLToPath(new URL('./index.html', import.meta.url)),
        copperline: fileURLToPath(new URL('./copperline.html', import.meta.url)),
      },
    },
  },
});
