import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// El sitio anterior vive en public/ y usa /assets/... → los bundles de Vite van a /_app
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    assetsDir: '_app',
    chunkSizeWarningLimit: 1200,
  },
})
