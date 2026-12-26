<p align="center">
  <a href="https://quirk.karyajari.id"><img src="https://quirk.karyajari.id/logo.svg" width="96" height="96" alt="Quirk UI logo"></a>
</p>

<h1 align="center">@quirk-ui/cli</h1>

<p align="center">Copies the source of <a href="https://www.npmjs.com/package/@quirk-ui/react">@quirk-ui/react</a> components into your project, so you can edit them.</p>

<p align="center">
  <a href="https://quirk.karyajari.id/docs/cli">CLI docs</a> ·
  <a href="https://quirk.karyajari.id/docs/gallery">Gallery</a>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@quirk-ui/cli"><img src="https://img.shields.io/npm/v/@quirk-ui/cli?label=@quirk-ui%2Fcli&color=007956" alt="@quirk-ui/cli on npm"></a>
  <img src="https://img.shields.io/badge/license-MIT-007956" alt="MIT license">
</p>

```bash
npx @quirk-ui/cli eject               # list the components
npx @quirk-ui/cli eject button dialog # copy two of them to src/components/quirk
```

Options: `--dir <path>` for another folder, `--force` to overwrite existing files.

The copied files need a StyleX compiler in your build. The command tells you when it is missing.
