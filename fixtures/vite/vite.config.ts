import { quirk } from '@quirk-ui/react/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const src = `${import.meta.dirname}/src`;

export default defineConfig({
  resolve: { alias: { '@': src } },
  plugins: [quirk({ stylex: { aliases: { '@/*': [`${src}/*`] } } }), react()],
});
