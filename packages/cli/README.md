# @quirk-ui/cli

Copies the source of [`@quirk-ui/react`](https://www.npmjs.com/package/@quirk-ui/react) components into your project, so you can edit them.

```bash
npx @quirk-ui/cli eject               # list the components
npx @quirk-ui/cli eject button dialog # copy two of them to src/components/quirk
```

Options: `--dir <path>` for another folder, `--force` to overwrite existing files.

The copied files need a StyleX compiler in your build. The command tells you when it is missing.
