import { defineConfig } from 'cf/config';

// Static export: build Next.js first, then deploy site/out directly.
export default defineConfig({
  worker: {
    name: 'francis',
    compatibilityDate: '2026-12-05',
  },
});
