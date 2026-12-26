import stylex from '@stylexjs/unplugin';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  // Keeps native light-dark(), which nested data-mode regions need.
  build: { cssTarget: ['chrome123', 'edge123', 'firefox120', 'safari17.5'] },
  plugins: [stylex.vite({ useCSSLayers: { before: ['quirk'] } }), react()],
});
