# Quirk UI

Typed, accessible React components styled with [StyleX](https://stylexjs.com). The look follows [Kumo](https://kumo-ui.com), Cloudflare's design system.

```bash
pnpm add @quirk-ui/react @stylexjs/stylex
```

```tsx
import '@quirk-ui/react/styles.css';
import { Button } from '@quirk-ui/react/button';

export const Save = () => <Button variant="primary">Save</Button>;
```

To change more than tokens and `sx` allow, copy the source of a component into your project:

```bash
npx @quirk-ui/cli eject button
```

## Repository

| Path | Content |
| --- | --- |
| `packages/react` | The components, one file each in `src` |
| `packages/cli` | The `quirk eject` command |
| `apps/docs` | Documentation site, built with TanStack Start and Fumadocs: guides, examples and generated prop tables |
| `fixtures` | Next.js and Vite apps that install the packed packages and compare ejected copies with the originals |

## Develop

You need Node 24 and pnpm.

```bash
pnpm install
pnpm --filter @quirk-ui/react exec playwright install chromium
pnpm dev            # builds the packages, then starts the docs
pnpm lint
pnpm typecheck      # run pnpm build once before this
pnpm test           # component tests in Chromium, CLI tests in Node
pnpm test:fixtures  # packed packages in real apps
```

After you change a component, run `pnpm build` so the docs pick it up.

Set `VITE_SITE_URL` (for example `https://example.com`, no slash at the end) when you build the docs for a public site. Link previews need it, because `og:image` must be an absolute URL. The docs also need a Node server: the share images and the `.md` pages are drawn on request.

To add a component `x`:

1. Write `packages/react/src/x.tsx` and export it from `src/index.ts`.
2. Add keyboard and accessibility tests in `packages/react/test`.
3. Add `apps/docs/src/examples/x.tsx` and `apps/docs/content/docs/components/x.mdx`, and list the page in `meta.json` there.

A React context that two files share belongs in a `.ts` file. The CLI only copies `.tsx` files, so ejected and npm components keep using the same context.

## Release

1. Run `pnpm changeset` in each pull request that changes a package.
2. Merging to `main` opens a pull request with the version changes.
3. Merging that one publishes to npm.

Before the first automatic release:

- Create the `quirk-ui` organisation on npm.
- Publish both packages once by hand: `pnpm changeset version`, commit, then `pnpm release`.
- Allow GitHub Actions to create pull requests in the repository settings.
- Add `release.yml` as a [trusted publisher](https://docs.npmjs.com/trusted-publishers) for each package, with `npm publish` as an allowed action. npm removes it if nothing is published through it within two days, so do this right before a release.

## License

MIT. Parts are derived from Kumo, see [the notice](packages/react/THIRD_PARTY_NOTICES.md).
