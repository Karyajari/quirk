import stylex from '@stylexjs/unplugin';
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
  // Keeps native light-dark(), which nested data-mode regions need.
  build: { cssTarget: ['chrome123', 'edge123', 'firefox120', 'safari17.5'] },
  plugins: [
    fumadocsMdx(),
    stylex.vite({ useCSSLayers: { before: ['quirk'] } }),
    // Text files such as /llms.txt have a server route instead.
    tanstackStart({ prerender: { enabled: true, filter: ({ path }) => !/\.(md|txt)$/.test(path) } }),
    react(),
  ],
});
