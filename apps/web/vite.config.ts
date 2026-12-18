/// <reference types="vitest/config" />
import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

const API_DEV_TARGET = 'http://localhost:3000';
const sharedSource = fileURLToPath(new URL('../../packages/shared/src/index.ts', import.meta.url));

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Nestly',
        short_name: 'Nestly',
        lang: 'pt-BR',
        start_url: '/',
        display: 'standalone',
        background_color: '#F5F6F3',
        theme_color: '#0F5E54',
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
    proxy: { '/api': API_DEV_TARGET },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: false,
  },
});
