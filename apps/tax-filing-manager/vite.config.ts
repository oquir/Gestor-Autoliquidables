import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Puerto fijo: el dashboard enlaza a FormMaker, y sin esto se repartirían los puertos al azar.
  server: { port: 5173, strictPort: true },
  // El preview usa los mismos puertos que dev: el enlace a FormMaker apunta a :5174 y, con el
  // 4173 por defecto de los dos, el segundo se correría a otro puerto y el enlace quedaría roto.
  preview: { port: 5173, strictPort: true },
  // jspdf solo se importa dinámicamente (al descargar el PDF): se pre-empaqueta al arrancar para que Vite no lo descubra tarde.
  optimizeDeps: { include: ['jspdf'] },
  // puente.html es la página sin interfaz con la que FormMaker y el consumidor comparten datos: Vite
  // la sirve sola en dev, pero al compilar hay que decirle que es una entrada más.
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        puente: resolve(import.meta.dirname, 'puente.html'),
      },
    },
  },
})
