import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: [
        'pwa/icon-192.png',
        'pwa/icon-512.png',
        'pwa/maskable-512.png',
        'pwa/apple-touch-icon.png',
        'lOGO.png',
      ],
      manifest: {
        name: 'NR Fish Market',
        short_name: 'NR Fish',
        description: 'Fresh Coastal Seafood, Custom Fish Cuts & Express Delivery',
        theme_color: '#FFFFFF',
        background_color: '#FFFFFF',
        display: 'standalone',
        orientation: 'portrait-primary',
        start_url: '/',
        scope: '/',
        icons: [
          { src: '/pwa/icon-48x48.png', sizes: '48x48', type: 'image/png' },
          { src: '/pwa/icon-72x72.png', sizes: '72x72', type: 'image/png' },
          { src: '/pwa/icon-96x96.png', sizes: '96x96', type: 'image/png' },
          { src: '/pwa/icon-128x128.png', sizes: '128x128', type: 'image/png' },
          { src: '/pwa/icon-144x144.png', sizes: '144x144', type: 'image/png' },
          { src: '/pwa/icon-152x152.png', sizes: '152x152', type: 'image/png' },
          { src: '/pwa/icon-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: '/pwa/icon-256x256.png', sizes: '256x256', type: 'image/png' },
          { src: '/pwa/icon-384x384.png', sizes: '384x384', type: 'image/png' },
          { src: '/pwa/icon-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: '/pwa/icon-maskable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
          { src: '/pwa/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        cleanupOutdatedCaches: true,
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/api\//],
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.startsWith('/api/'),
            handler: 'NetworkOnly',
          },
          {
            urlPattern: /\.(?:png|jpg|jpeg|svg|webp|woff2?)$/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'nr-static-assets-v1',
              expiration: {
                maxEntries: 80,
                maxAgeSeconds: 60 * 60 * 24 * 30,
              },
            },
          },
        ],
      },
    }),
  ],
});
