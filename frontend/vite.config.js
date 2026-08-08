import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: false,       // Don't expose source in production
    chunkSizeWarningLimit: 600,
  },
  server: {
    port: 5173,
  },
})
