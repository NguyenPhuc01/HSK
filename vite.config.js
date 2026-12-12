import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'HSK 1 Reader',
        short_name: 'HSK1',
        description: 'Đọc giáo trình & bài tập HSK 1 kèm audio',
        theme_color: '#0d9488',
        background_color: '#f1f5f9',
        display: 'standalone',
        orientation: 'portrait-primary',
        start_url: '/',
        lang: 'vi',
        scope: '/',
        icons: [
          {
            src: 'pwa-192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: 'pwa-512.png',
            sizes: '512x512',
            type: 'image/png',
          },
          {
            src: 'pwa-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        runtimeCaching: [
          {
            // PDF lớn: hiện cache ngay, nền tải lại khi online (cập nhật bản mới).
            // URL có ?v= trong books.js — bump pdfVersion khi thay file để bỏ cache cũ.
            urlPattern: ({ url }) => /\.pdf$/i.test(url.pathname),
            handler: 'NetworkFirst',
            options: {
              cacheName: 'hsk1-pdf-v2',
              networkTimeoutSeconds: 60,
              expiration: {
                maxEntries: 48,
                maxAgeSeconds: 60 * 60 * 24 * 90,
              },
              // Chỉ cache bản đủ (200). Không cache 206 partial — tránh vỡ pdf.js.
              cacheableResponse: { statuses: [200] },
            },
          },
          {
            urlPattern: /\/(audio|exams)\/.+\.mp3$/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'hsk1-audio',
              expiration: {
                maxEntries: 140,
                maxAgeSeconds: 60 * 60 * 24 * 90,
              },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: /^https:\/\/cdn\.jsdelivr\.net\/npm\/hanzi-writer-data/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'hanzi-writer-data',
              expiration: {
                maxEntries: 200,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
      devOptions: {
        enabled: true,
      },
    }),
  ],
  server: {
    host: true,
    port: 5173,
  },
})
