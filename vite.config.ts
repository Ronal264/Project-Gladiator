import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ command }) => ({
  // Vercel serves the site at the domain root.
  base: '/',
  plugins: [react()],
  server: { host: '127.0.0.1', port: 5173 },
  build: {
    target: 'es2020',
    rollupOptions: {
      output: {
        manualChunks: {
          pdf: ['pdf-lib'],
          zip: ['jszip'],
        },
      },
    },
  },
}))
