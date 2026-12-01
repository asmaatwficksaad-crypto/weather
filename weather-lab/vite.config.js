
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  base: '/weather/',
  devtools: {
    apply: 'serve',
  },
  plugins: [react()],
})
