import { resolve } from 'node:path'
import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    lib: {
      entry: resolve(__dirname, 'src/worker.ts'),
      formats: ['es'],
      fileName: 'worker',
    },
    rollupOptions: {
      // Bundle everything — tailwindcss + inlined CSS — so the worker is self-contained.
    },
  },
})
