<p align="center">
  <a href="https://quirk.karyajari.id"><img src="https://quirk.karyajari.id/logo.svg" width="96" height="96" alt="Quirk UI logo"></a>
</p>

<h1 align="center">@quirk-ui/react</h1>

<p align="center">Typed, accessible React 19 components with compiled <a href="https://stylexjs.com">StyleX</a> styles.</p>

<p align="center">
  <a href="https://quirk.karyajari.id/docs">Docs</a> ·
  <a href="https://quirk.karyajari.id/docs/gallery">Gallery</a> ·
  <a href="https://quirk.karyajari.id/docs/theming">Theming</a>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@quirk-ui/react"><img src="https://img.shields.io/npm/v/@quirk-ui/react?label=@quirk-ui%2Freact&color=007956" alt="@quirk-ui/react on npm"></a>
  <img src="https://img.shields.io/badge/license-MIT-007956" alt="MIT license">
</p>

```bash
pnpm add @quirk-ui/react @stylexjs/stylex
```

```tsx
import '@quirk-ui/react/styles.css';
import { Button } from '@quirk-ui/react/button';

export const Save = () => <Button variant="primary">Save</Button>;
```

The [installation guide](https://quirk.karyajari.id/docs/installation) covers the browser targets and the StyleX setup for Next.js and Vite.

`@quirk-ui/react/chart` also needs `echarts`, and `@quirk-ui/react/code-block` and `@quirk-ui/react/code-input` need `shiki`. `@quirk-ui/react/rich-text-editor` needs `@tiptap/react`, `@tiptap/pm` and `@tiptap/starter-kit`.

Change colours, sizes and radii with the `--quirk-*` CSS variables. [Theming](https://quirk.karyajari.id/docs/theming) lists them. To edit a component itself, copy its source with [`npx @quirk-ui/cli eject button`](https://quirk.karyajari.id/docs/cli).
