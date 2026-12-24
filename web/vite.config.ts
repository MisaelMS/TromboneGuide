import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // caminhos relativos: funciona tanto em localhost quanto no GitHub Pages
  // (que serve o site em /TromboneGuide/)
  base: './',
  server: { host: true },
})
