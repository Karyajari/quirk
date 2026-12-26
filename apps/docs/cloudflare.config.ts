import { defineConfig } from 'cf/config';

// Static files only, so no Worker code runs.
export default defineConfig({
  worker: {
    name: 'quirk-docs',
    compatibilityDate: '2026-12-01',
    domains: ['quirk.karyajari.id'],
    assets: { htmlHandling: 'drop-trailing-slash', notFoundHandling: '404-page' },
  },
});
