# @quirk-ui/css

## 0.4.1

### Patch Changes

- f0ce820: Round the corners of a card or dialog next to its `<header>` and `<footer>`, like the React card.

## 0.4.0

### Minor Changes

- 9b63843: Add a stylesheet that gives plain HTML the Quirk look without React or a build. Load it from a CDN:
  
  ```html
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@quirk-ui/css@0.4/dist/quirk.css" />
  
  <button class="primary">Save</button>
  ```
  
  It covers text, buttons, forms, cards, tables, badges, banners, dialogs and dark mode. See [Plain HTML](https://quirk.karyajari.id/docs/html).
