import { readdirSync, readFileSync } from 'node:fs';
import react from '@vitejs/plugin-react';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

// Vite reloads the page, which fails the run, when it first meets a dependency during a test.
const dependencies = new Set(
  readdirSync('dist')
    // vite.js runs in Node, not in the browser.
    .filter((file) => file.endsWith('.js') && file !== 'vite.js')
    .flatMap((file) => [...readFileSync(`dist/${file}`, 'utf8').matchAll(/(?:from|import)[ (]*["']([^."'][^"']*)["']/g)].map((match) => match[1]!)),
);

// Tests import the built package by name, so they check what npm users get. Run `pnpm build` first.
export default defineConfig({
  plugins: [react()],
  optimizeDeps: { include: [...dependencies] },
  test: {
    include: ['test/**/*.test.tsx'],
    setupFiles: ['test/setup.ts'],
    testTimeout: 6000,
    browser: {
      enabled: true,
      headless: true,
      screenshotFailures: false,
      provider: playwright(),
      instances: [{ browser: 'chromium' }],
    },
  },
});
