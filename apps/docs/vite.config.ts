import { quirk } from '@quirk-ui/react/vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import react from '@vitejs/plugin-react';
import { fumadocsMdx } from 'fumadocs-mdx/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  server: { port: 3000 },
  preview: { port: 3000 },
  resolve: { alias: { '@': `${import.meta.dirname}/src` } },
  // Has a native part that cannot be bundled.
  ssr: { external: ['takumi-js'] },
  plugins: [
    fumadocsMdx(),
    quirk(),
    // scripts/static-files.ts writes the text files.
    tanstackStart({ prerender: { enabled: true, filter: ({ path }) => !/\.(md|txt)$/.test(path) } }),
    react(),
  ],
});
