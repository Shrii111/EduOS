import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

export default defineConfig({
  plugins: [react()],
  server: {
    fs: {
      // Allow serving files from specified directories
      allow: [
        // Project root
        process.cwd(),
        // Parent directory
        resolve(process.cwd(), '..'),
        // Desktop directory
        'C:/Users/SHRISTI/OneDrive/Desktop',
        // Add any other directories you need to access
      ]
    }
  },
  // For building the app with the same permissions
  build: {
    rollupOptions: {
      output: {
        manualChunks: undefined,
      },
    },
  },
})
