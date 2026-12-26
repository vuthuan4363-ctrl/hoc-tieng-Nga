/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';
import { VitePWA } from 'vite-plugin-pwa';

/**
 * BASE_PATH: đường dẫn gốc khi triển khai. Mặc định './' (tương đối) — vì app dùng
 * router kiểu hash nên cùng một bản build chạy được ở '/', '/hoc-tieng-nga/' hay bất kỳ
 * thư mục con nào. Có thể đặt tuyệt đối, ví dụ BASE_PATH=/hoc-tieng-nga/.
 */
const base = process.env.BASE_PATH ?? './';
const LEVELS = ['a0', 'a1', 'a2', 'b1', 'b2', 'c1', 'c2'] as const;

export default defineConfig({
  base,
  define: {
    __APP_VERSION__: JSON.stringify(process.env.npm_package_version ?? '0.0.0'),
  },
  plugins: [
    preact(),
    VitePWA({
      registerType: 'prompt',
      injectRegister: null,
      includeAssets: ['fonts/*.woff2', 'icons/*.svg', 'icons/*.png'],
      manifest: {
        name: 'Học tiếng Nga — từ A0 đến C2',
        short_name: 'Tiếng Nga',
        description: 'Tự học tiếng Nga cho người Việt, từ con số 0 đến trình độ gần bản ngữ.',
        lang: 'vi',
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: '#f4f6fb',
        theme_color: '#2d4be0',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'icons/icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        // Chỉ precache "vỏ" ứng dụng. Nội dung và audio từng cấp được cache riêng khi dùng.
        globPatterns: ['**/*.{js,css,html,woff2,svg,png,webmanifest}'],
        // asr/**: mô hình chấm phát âm chỉ tải khi người học bấm bật (Cache API riêng, DECISIONS mục 56).
        globIgnores: ['data/**', 'audio/**', 'asr/**'],
        navigateFallback: null,
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            urlPattern: /\/data\/catalog\.json$/,
            handler: 'NetworkFirst',
            options: { cacheName: 'catalog', networkTimeoutSeconds: 4 },
          },
          {
            urlPattern: /\/data\/common\//,
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'common' },
          },
          {
            // Bản thu người thật có thể được thu lại với cùng tên file: phát bản đã cache,
            // đồng thời tải bản mới cho lần sau.
            urlPattern: /\/audio\/human\//,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'audio-human',
              rangeRequests: true,
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: /\/audio\/common\//,
            handler: 'CacheFirst',
            options: { cacheName: 'common', cacheableResponse: { statuses: [0, 200] } },
          },
          ...LEVELS.flatMap((level) => [
            {
              urlPattern: new RegExp(`/data/${level}/`),
              handler: 'StaleWhileRevalidate' as const,
              options: { cacheName: `level-${level}` },
            },
            {
              // Audio đặt tên theo hash nội dung nên không bao giờ đổi: cache trước.
              urlPattern: new RegExp(`/audio/${level}/`),
              handler: 'CacheFirst' as const,
              options: {
                cacheName: `level-${level}`,
                rangeRequests: true,
                cacheableResponse: { statuses: [0, 200] },
              },
            },
          ]),
        ],
      },
    }),
  ],
  // Worker chấm phát âm (ONNX Runtime Web) là module ES; chỉ tải khi người học bật tính năng.
  worker: { format: 'es' },
  build: {
    target: 'es2020',
    sourcemap: false,
    reportCompressedSize: true,
  },
  test: {
    include: ['tests/unit/**/*.test.{ts,tsx}'],
    environment: 'node',
    setupFiles: ['tests/unit/setup.ts'],
    // Test tương phản đọc nội dung thật của tokens.css (?raw).
    css: { include: [/tokens\.css/] },
  },
});
