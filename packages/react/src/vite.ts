import { unplugin as stylex, type UserOptions } from '@stylexjs/unplugin';
import type { Plugin } from 'vite';

export interface QuirkOptions {
  /** Options for the StyleX plugin, such as `aliases`. `useCSSLayers` is fixed, because your styles only win over the library's with the right value. */
  stylex?: Omit<Partial<UserOptions>, 'useCSSLayers'>;
}

function isInstalled(name: string) {
  try {
    import.meta.resolve(name);
    return true;
  } catch {
    return false;
  }
}

/** Sets up Vite for Quirk UI: compiles StyleX in your project and keeps native `light-dark()`, which nested `data-mode` regions need. */
export function quirk(options: QuirkOptions = {}): Plugin[] {
  return [
    {
      name: 'quirk',
      config: () => ({
        build: { cssTarget: ['chrome123', 'edge123', 'firefox120', 'safari17.5'] },
        // The StyleX plugin stops Vite from pre-bundling the library, and the dev server cannot load CommonJS files as they are.
        optimizeDeps: {
          // The StyleX plugin loads dependencies while it transforms a file, and Vite would hold them until that file is done.
          holdUntilCrawlEnd: false,
          // One copy of Base UI. If the app imports parts of it, Vite would bundle those apart from the library's, and a Form would not see its fields.
          exclude: ['@base-ui/react'],
          include: [
            '@quirk-ui/react > @base-ui/react > use-sync-external-store/shim',
            '@quirk-ui/react > @base-ui/react > use-sync-external-store/shim/with-selector',
            // Only the rich text editor needs these. Vite warns about entries that are not installed.
            ...['@tiptap/react', '@tiptap/starter-kit'].filter(isInstalled),
          ],
        },
      }),
    },
    stylex.vite({
      ...options.stylex,
      // The app's styles win over the library's.
      useCSSLayers: { before: ['quirk'] },
      // The plugin does not use cssTarget. These are the same versions, in the format of Lightning CSS.
      lightningcssOptions: { targets: { chrome: 123 << 16, edge: 123 << 16, firefox: 120 << 16, safari: (17 << 16) | (5 << 8) }, ...options.stylex?.lightningcssOptions },
    }),
  ];
}
