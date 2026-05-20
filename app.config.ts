import { defineConfig } from '@solidjs/start/config';

export default defineConfig({
  server: {
    preset: 'cloudflare-module',
    compatibilityDate: '2024-12-01',
    compatibilityFlags: ['nodejs_compat'],
  },
});
