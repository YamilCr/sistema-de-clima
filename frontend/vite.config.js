import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // La misma compilación se puede servir desde la raíz o desde una subcarpeta.
  base: './',
  plugins: [vue(), tailwindcss()],
  build: {
    license: { fileName: 'licencias-dependencias.md' },
  },
})
