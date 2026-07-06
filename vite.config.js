import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  // Optional: force CSS processing
  css: {
    postcss: './postcss.config.js',
  },
  server: {
    allowedHosts: true,
  },
})