---
'@quirk-ui/react': minor
---

Add a Vite plugin. `quirk()` from `@quirk-ui/react/vite` replaces the StyleX plugin, `optimizeDeps` and `cssTarget` in your config:

```ts
import { quirk } from '@quirk-ui/react/vite';

export default defineConfig({ plugins: [quirk(), react()] });
```

Pass StyleX options, such as `aliases`, with `quirk({ stylex: { ... } })`.

It needs `@stylexjs/unplugin`, and Vite 7 or 8. An existing manual setup keeps working.
