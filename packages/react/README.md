# @quirk-ui/react

Typed, accessible React 19 components with compiled [StyleX](https://stylexjs.com) styles.

```bash
pnpm add @quirk-ui/react @stylexjs/stylex
```

```tsx
import '@quirk-ui/react/styles.css';
import { Button } from '@quirk-ui/react/button';

export const Save = () => <Button variant="primary">Save</Button>;
```

`@quirk-ui/react/chart` also needs `echarts`, and `@quirk-ui/react/code-block` and `@quirk-ui/react/code-input` need `shiki`. `@quirk-ui/react/rich-text-editor` needs `@tiptap/react`, `@tiptap/pm` and `@tiptap/starter-kit`.

Change colours, sizes and radii with the `--quirk-*` CSS variables. To edit a component itself, copy its source with `npx @quirk-ui/cli eject button`.
