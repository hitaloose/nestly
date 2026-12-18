/// <reference types="vitest/config" />
import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

const DEFAULT_API_PORT = '3000';
const monorepoRoot = fileURLToPath(new URL('../..', import.meta.url));
const sharedSource = fileURLToPath(new URL('../../packages/shared/src/index.ts', import.meta.url));

// Read only here (no client prefix), so nothing from the root .env reaches the browser bundle.
function apiDevTarget(mode: string): string {
  const { PORT } = loadEnv(mode, monorepoRoot, '');
  return `http://localhost:${PORT || DEFAULT_API_PORT}`;
}

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg', 'apple-touch-icon-180x180.png'],
      manifest: {
        name: 'Nestly',
        short_name: 'Nestly',
        lang: 'pt-BR',
        start_url: '/',
        display: 'standalone',
        background_color: '#F5F6F3',
        theme_color: '#0F5E54',
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'maskable-icon-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html}', '**/*-latin-*.woff2'],
        navigateFallbackDenylist: [/^\/api\//],
      },
    }),
  ],
  resolve: {
    // Use the shared package source directly so web always sees the current code.
    alias: { '@nestly/shared': sharedSource },
  },
  server: {
    proxy: { '/api': apiDevTarget(mode) },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: false,
  },
}));
