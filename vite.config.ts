import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    include: ['sql.js']
  },
  build: {
    target: 'esnext',
    commonjsOptions: {
      include: [/sql\.js/, /node_modules/]
    }
  }
})
