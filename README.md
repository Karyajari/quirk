<p align="center">
  <a href="https://quirk.karyajari.id"><img src="apps/docs/public/logo.svg" width="96" height="96" alt="Quirk UI logo"></a>
</p>

<h1 align="center">Quirk UI</h1>

<p align="center">Typed, accessible React components styled with <a href="https://stylexjs.com">StyleX</a>.</p>

<p align="center">
  <a href="https://quirk.karyajari.id/docs">Docs</a> ·
  <a href="https://quirk.karyajari.id/docs/gallery">Gallery</a> ·
  <a href="https://quirk.karyajari.id/docs/theming">Theming</a> ·
  <a href="https://quirk.karyajari.id/docs/cli">CLI</a> ·
  <a href="https://quirk.karyajari.id/docs/skills/quirk-pdf">Skills</a>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@quirk-ui/react"><img src="https://img.shields.io/npm/v/@quirk-ui/react?label=@quirk-ui%2Freact&color=007956" alt="@quirk-ui/react on npm"></a>
  <a href="https://www.npmjs.com/package/@quirk-ui/cli"><img src="https://img.shields.io/npm/v/@quirk-ui/cli?label=@quirk-ui%2Fcli&color=007956" alt="@quirk-ui/cli on npm"></a>
  <img src="https://img.shields.io/badge/license-MIT-007956" alt="MIT license">
</p>

<a href="https://quirk.karyajari.id/docs/gallery">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/images/gallery-dark.png">
    <img src=".github/images/gallery-light.png" alt="The gallery page, with live buttons, menus and forms">
  </picture>
</a>

## Install

```bash
npm install @quirk-ui/react @stylexjs/stylex
```

```tsx
import '@quirk-ui/react/styles.css';
import { Button } from '@quirk-ui/react/button';

export const Save = () => <Button variant="primary">Save</Button>;
```

That is all you need to use the components. To write your own StyleX styles, copy component source or show a dark area on a light page, follow the [optional setup](https://quirk.karyajari.id/docs/installation#optional-setup). In Vite it is one plugin.

### Without React

One stylesheet gives plain HTML the same look, with no build. [Plain HTML](https://quirk.karyajari.id/docs/html)

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@quirk-ui/css@0.4/dist/quirk.css" />

<button class="primary">Save</button>
```

## Make it yours

1. **Theme it.** Every colour, radius and size is a `--quirk-*` CSS variable. [Theming](https://quirk.karyajari.id/docs/theming)
2. **Adjust one place.** Components take StyleX styles through `sx`.
3. **Own the source.** Copy a component into your project and edit it. [CLI](https://quirk.karyajari.id/docs/cli)

```bash
npx @quirk-ui/cli eject button
```

The look follows [Kumo](https://kumo-ui.com), Cloudflare's design system.

## Agent skills

Skills for coding agents such as Claude Code, Codex and Cursor:

```bash
npx skills add Karyajari/quirk
```

| Skill | Result |
| --- | --- |
| [`quirk-pdf`](skills/quirk-pdf/SKILL.md) | Reports, proposals and other documents as a PDF that looks like Quirk, with tables, diagrams and charts. The agent makes the PDF with Node and Chrome. Without them, you save it from your browser. [Guide](https://quirk.karyajari.id/docs/skills/quirk-pdf) |

## Repository

| Path | Content |
| --- | --- |
| `packages/react` | The components, one file each in `src` |
| `packages/css` | The stylesheet for plain HTML |
| `packages/cli` | The `quirk eject` command |
| `apps/docs` | Documentation site, built with TanStack Start and Fumadocs: guides, examples and generated prop tables |
| `skills` | The agent skills, one folder each |
| `fixtures` | Next.js and Vite apps that install the packed packages, compare ejected copies with the originals, and use every component in a browser |

## Develop

You need Node 24 and pnpm.

```bash
pnpm install
pnpm --filter @quirk-ui/react exec playwright install chromium
pnpm dev            # builds the packages, then starts the docs
pnpm lint
pnpm typecheck      # run pnpm build once before this
pnpm test           # component tests in Chromium, CLI and skill tests in Node
pnpm test:fixtures  # packed packages in real apps, with the sanity check
```

After you change a component, run `pnpm build` so the docs pick it up.

To add a component `x`:

1. Write `packages/react/src/x.tsx` and export it from `src/index.ts`.
2. Add keyboard and accessibility tests in `packages/react/test`.
3. Add `apps/docs/src/examples/x.tsx` and `apps/docs/content/docs/components/x.mdx`, and list the page in `meta.json` there.

A React context that two files share belongs in a `.ts` file. The CLI only copies `.tsx` files, so ejected and npm components keep using the same context.

## Deploy the docs

Cloudflare Workers Builds deploys every push to `main` to [quirk.karyajari.id](https://quirk.karyajari.id) as static files. The Worker `quirk-docs` is connected to this repository, builds from the root folder with `pnpm run build`, and deploys with `pnpm --filter docs run deploy`.

To deploy by hand, run `pnpm --filter docs exec cf auth login` once, then:

```bash
pnpm build
pnpm --filter docs run deploy
```

The address is set in `apps/docs/cloudflare.config.ts` and in the `deploy` script, because link previews need absolute URLs.

## Release

1. Run `pnpm changeset` in each pull request that changes a package.
2. Merging to `main` opens a pull request with the version changes.
3. Merging that one publishes to npm, but only if CI passes again on `main`.

All packages always have the same version. A change to one of them releases all of them.

CI includes the sanity check in `fixtures/sanity.ts`. It installs the packed library in a Vite app and opens every docs example in the dev server: console errors, accessibility in light and dark, popups, and phone width. It also clicks through a small app and submits a form with every control. CI does this in Chromium, Firefox and WebKit. On your machine it is only Chromium, unless you set `SANITY_BROWSERS=chromium,firefox`. A new docs example is included automatically.

Publishing uses `release.yml` as a [trusted publisher](https://docs.npmjs.com/trusted-publishers), so there is no npm token. npm removes a new trusted publisher if nothing is published through it within two days.

## License

MIT. Parts are derived from Kumo, see [the notice](packages/react/THIRD_PARTY_NOTICES.md).
