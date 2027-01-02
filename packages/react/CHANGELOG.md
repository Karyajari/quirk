# @quirk-ui/react

## 0.4.1

No changes in this release.

## 0.4.0

No changes in this release.

## 0.3.0

### Minor Changes

- ac7511b: Add a Vite plugin. `quirk()` from `@quirk-ui/react/vite` replaces the StyleX plugin, `optimizeDeps` and `cssTarget` in your config:
  
  ```ts
  import { quirk } from '@quirk-ui/react/vite';
  
  export default defineConfig({ plugins: [quirk(), react()] });
  ```
  
  Pass StyleX options, such as `aliases`, with `quirk({ stylex: { ... } })`.
  
  It needs `@stylexjs/unplugin`, and Vite 7 or 8. An existing manual setup keeps working.

## 0.2.0

### Minor Changes

- a08a83e: Fix controls in `Form`:
  
  - `Textarea`, `CodeInput`, `TagInput` and `Slider`, and a `Select` that only has a `label`, are validated and submitted. A `TagInput` gives its tags as an array.
  - Controls that only have an `aria-label` are validated and submitted too.
  - `Checkbox`, `Switch`, `CheckboxGroup` and `RadioGroup` show browser messages and server errors.
  - `CodeInput`, `TagInput`, `InputGroup` and `SensitiveInput` get a red border when the form finds them invalid.
  
  A control without a label keeps its text and focus when its `error` appears. A click on the label of a `Textarea` or `CodeInput` with its own `id` focuses it.
  
  The popup of a `Combobox` with a `ComboboxSearch` is named after that field.
  
  If you ejected `field` or `form`, eject them again. With an older `field`, a label no longer reaches a control that has no label of its own inside a `Form`.

## 0.1.1

### Patch Changes

- 1ee8cbb: Link to the documentation at https://quirk.karyajari.id.

## 0.1.0

### Minor Changes

- 33bbd34: First release.
