/*
 *   vite.config.ts
 *   YSA Activities App
 *
 *   Created by Kenner Hartman on 2/6/2026.
 *   Copyright (c) 2026 by Kenner Hartman. All rights reserved.
 */

import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    vueDevTools(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    host: "0.0.0.0"
  },
})
