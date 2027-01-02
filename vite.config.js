import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  // Eigen adres (app.derondetafel.be): BASIS=/ meegeven bij het bouwen.
  base: process.env.BASIS || '/derondetafel/',
  build: { chunkSizeWarningLimit: 1200, assetsInlineLimit: 0 },
  plugins: [preact(), VitePWA({
    registerType: 'autoUpdate',
    workbox: { globPatterns: ['**/*.{js,css,html,webp,png,woff2}'], globIgnores: ['**/flyer-*', '**/assets/[0-9]*.webp'],
      // Spelbeelden (bestandsnaam = BGG-nummer) komen pas op de gsm als iemand ze bekijkt, en blijven dan bewaard.
      runtimeCaching: [{ urlPattern: /\/assets\/\d+-[^/]+\.webp$/, handler: 'CacheFirst', options: { cacheName: 'spelbeelden', expiration: { maxEntries: 500 } } }] },
    manifest: {
      name: 'De Ronde Tafel', short_name: 'Ronde Tafel', lang: 'nl-BE', description: 'De app van spellenclub De Ronde Tafel',
      display: 'standalone', orientation: 'portrait', background_color: '#ffffff', theme_color: '#d3bda9',
      icons: [
        { src: 'icoon/icoon-192.png', sizes: '192x192', type: 'image/png' },
        { src: 'icoon/icoon-512.png', sizes: '512x512', type: 'image/png' },
        { src: 'icoon/icoon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
      ]
    }
  })]
});
