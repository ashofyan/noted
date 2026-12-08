import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import laravel from 'laravel-vite-plugin';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
    plugins: [
        laravel({ input: ['resources/js/inertia.tsx'], refresh: true }),
        react(),
        tailwindcss(),
        VitePWA({
            registerType: 'autoUpdate',
            includeAssets: ['favicon.ico', 'favicon.svg', 'apple-touch-icon.png', 'icons.svg', 'pwa-64x64.png', 'pwa-192x192.png', 'pwa-512x512.png', 'maskable-icon-512x512.png'],
            manifest: {
                name: 'Noted - Notes & Documentation', short_name: 'Noted',
                description: 'Modern, minimalist, and lightning fast note-taking web application',
                theme_color: '#0a0a0a', background_color: '#0a0a0a', display: 'standalone', orientation: 'any',
                scope: '/', start_url: '/', categories: ['productivity', 'utilities', 'notes'],
                icons: [
                    { src: '/pwa-64x64.png', sizes: '64x64', type: 'image/png' },
                    { src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
                    { src: '/pwa-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
                    { src: '/maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
                ],
            },
            workbox: { globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2}'], cleanupOutdatedCaches: true },
            devOptions: { enabled: true },
        }),
    ],
});
