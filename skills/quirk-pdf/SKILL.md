---
name: quirk-pdf
description: Makes a PDF document in the Quirk UI style, with cards, tables, status badges, diagrams and charts. Use when the user wants a report, proposal, spec, architecture document, summary or other write-up as a PDF, or wants to change one made with this skill.
---

# Quirk PDF

You write the content as HTML. `render.mjs` adds the Quirk styles, fonts and icons, and prints it with Chrome. `<skill>` below is the folder of this file.

## Steps

1. **Collect the facts.** Read the sources themselves (code, data, tickets), because older documents go stale. Done when every number, date and status you will write has a source you have opened.
2. **Copy [`template.html`](template.html)** to `<name>.html` where the user wants the PDF, or next to their other documents. Keep this file: it is the source for later changes.
3. **Write the content.** Replace every sample, and keep only the sections this document needs. Set `<title>`, which is also the footer, and `lang`. Read [`DIAGRAMS.md`](DIAGRAMS.md) before you draw a diagram or chart.
4. **Print it:**

   ```sh
   node <skill>/render.mjs <name>.html
   ```

   This writes `<name>.pdf`. It stops when an icon, link target or local image does not exist.
5. **Look at every page as an image.** If you cannot open a PDF directly, convert it into a temporary folder with `pdftoppm -r 80 -png <name>.pdf <folder>/page`, or without Poppler:

   ```sh
   uv run --with pymupdf python -c "import sys, pymupdf; [p.get_pixmap(dpi=80).save(f'{sys.argv[2]}/page-{p.number + 1}.png') for p in pymupdf.open(sys.argv[1])]" <name>.pdf <folder>
   ```

   Fix and print again until no page has cut-off or overlapping text, sample text, or a large gap that a different break would close.
6. **Give the user the path of the PDF**, and say what you could not verify.

## Parts

The template shows the markup of the common parts.

| Part | Markup | Use |
| --- | --- | --- |
| Heading | `.brand`, `h1`, `p.subtitle` | Once, at the top. `.brand` is the user's product or team, with its logo as an `img` or `svg` if there is one |
| Banner | `.banner` with `info`, `warning`, `error` or `neutral` | `info`: the main message. `warning`: an open issue or a limit. `error`: a failure. At most two on a page, or none stands out |
| Card | `.card` > `.card-body`, with an optional `.card-header` first | Around every table and figure |
| Table | `td.label` for name and value rows, `.num` for numbers, `.nowrap` for short text that must stay on one line, `.break` for long URLs, paths and hashes, which otherwise push the next columns off the page | A header row goes in `thead`, so it repeats on each page |
| Badge | `.badge`, plain or with `info`, `success`, `warning` or `error` | A status, always as a word. Plain is for "not started" |
| Good results | `ul.checks` | Each item starts with an icon |
| Icon | `<svg class="icon blue"><use href="#i-clock"/></svg>` | Before a row name, in a banner or in `ul.checks`. Colours: `blue`, `green`, `orange`, `red`, `purple`, `teal`, `grey` |
| Text | `h3`, `p`, `ul`, `ol`, `a`, `code`, `pre`, `blockquote`, `img` | Styled without classes |

Icons: `info`, `success`, `warning`, `error`, `calendar`, `clock`, `next`, `undo`, `target`, `flag`, `user`, `money`, `mail`, `chart`, `file`, `link`, `code`, `app`, `database`, `globe`, `lock`. For another one, add an `<svg width="0" height="0">` to the body with a `<symbol id="i-name" viewBox="0 0 16 16">`, drawn as lines 1.5 wide.

## Page breaks

Chrome fills the pages and numbers them. Cards, banners, figures and table rows stay whole, so a card that does not fit moves to the next page.

- **Table longer than about half a page:** add `split` to its `.card`, so it continues on the next page.
- **Start a section on a new page:** `<h2 class="new-page">`.

## Style

- **Order:** main message, summary, details, findings, next steps, limits.
- **Colour:** text, cards and tables stay grey. Status colours mean something: green is good, orange needs care, red failed, blue is information.
- **Claims:** mark a cause that is not confirmed, and say what was not checked.
- **Secrets:** leave out keys, internal addresses and personal data unless the user asks for them. A PDF gets forwarded.

## Changes for one document

The `<style>` in the template's head wins over the built-in styles:

```css
@page { size: A4 landscape }          /* or letter */
:root { --quirk-brand: #6d28d9; --quirk-text-link: #6d28d9 }
```

If the user's project has its own `--quirk-*` values, copy them here. All names are in [`assets/report.css`](assets/report.css). Scripts in the document do not run.
