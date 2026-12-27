import { unplugin as stylex } from '@stylexjs/unplugin';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  // Keeps native light-dark(), which nested data-mode regions need.
  build: { cssTarget: ['chrome123', 'edge123', 'firefox120', 'safari17.5'] },
  // The StyleX plugin stops Vite from pre-bundling the library, and the dev server cannot load CommonJS files as they are.
  optimizeDeps: {
    // The plugin loads dependencies while it transforms a file, and Vite would hold them until that file is done.
    holdUntilCrawlEnd: false,
    // One copy of Base UI. If the app imports parts of it, Vite would bundle those apart from the library's, and a Form would not see its fields.
    exclude: ['@base-ui/react'],
    include: [
      '@quirk-ui/react > @base-ui/react > use-sync-external-store/shim',
      '@quirk-ui/react > @base-ui/react > use-sync-external-store/shim/with-selector',
      '@tiptap/react',
      '@tiptap/starter-kit',
    ],
  },
  plugins: [stylex.vite({ useCSSLayers: { before: ['quirk'] } }), react()],
});
