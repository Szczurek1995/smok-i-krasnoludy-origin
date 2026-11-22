import { fileURLToPath } from 'node:url';
import legacy from '@vitejs/plugin-legacy';
import vue from '@vitejs/plugin-vue';
import autoprefixer from 'autoprefixer';
import { defineConfig } from 'vite';
import { offlineGame } from './build/offline-game.js';

export default defineConfig({
    plugins: [vue(), legacy(), offlineGame()],
    css: {
        postcss: {
            plugins: [autoprefixer()]
        }
    },
    resolve: {
        alias: {
            '@': fileURLToPath(new URL('./src', import.meta.url))
        }
    },
    server: {
        port: 8080
    }
});
