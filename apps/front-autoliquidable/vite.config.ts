import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { visualizer } from 'rollup-plugin-visualizer';

export default defineConfig({
    plugins: [
        react(),
        tailwindcss(),
        visualizer({
            open: false,
            filename: 'bundle-stats.html',
            gzipSize: true,
            brotliSize: true,
        }),
    ],
    // Puerto propio: el dashboard usa 5173 y FormMaker 5174.
    server: { port: 5175, strictPort: true },
    preview: { port: 5175, strictPort: true },
    resolve: {
        alias: {
            '@': '/src',
            '@app': '/src/app',
            '@processes': '/src/processes',
            '@pages': '/src/pages',
            '@widgets': '/src/widgets',
            '@features': '/src/features',
            '@entities': '/src/entities',
            '@shared': '/src/shared',
        },
    },
});
