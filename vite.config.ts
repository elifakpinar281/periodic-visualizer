import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  base: mode === 'folder' ? './' : '/',
  build: { chunkSizeWarningLimit: 2000, outDir: mode === 'folder' ? 'dist-preview' : 'dist' },
}))
