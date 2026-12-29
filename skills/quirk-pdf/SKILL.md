---
name: quirk-pdf
description: Creates polished PDF reports and documents from scratch in the Quirk UI style, with cards, tables, status badges, diagrams and charts. Use when the user asks for a new report, proposal, spec, architecture document, summary or other write-up as a PDF, or wants to change one made with this skill. General PDF skills are for reading, merging, splitting or filling in existing PDF files.
---

# Quirk PDF

You write the content as HTML. `render.mjs` adds the Quirk styles, fonts and icons, prints it with Chrome and checks the layout. Without Node or Chrome, the user saves the PDF from their own browser. `<skill>` below is the folder of this file.

## Steps

1. **Collect the facts.** Read the sources themselves (code, data, tickets), because older documents go stale. Done when every number, date and status you will write has a source you have opened.
2. **Copy [`template.html`](template.html)** to `<name>.html` where the user wants the PDF, or next to their other documents. Keep this file: it is the source for later changes.
3. **Write the content.** Set `<title>`, which is also the footer, and `lang`. Give each thing the user asked for its own section, in their order, and remove the template sections nobody needs. Read [`DIAGRAMS.md`](DIAGRAMS.md) before you draw a diagram or chart. Write a table of more than about 15 rows with a script that reads the source, so no row is lost or mistyped.
4. **Print it:**

   ```sh
   node <skill>/render.mjs <name>.html
   ```

   If it cannot run, because there is no Node 20.11 or newer or no Chrome, install nothing and follow [Without Node or Chrome](#without-node-or-chrome) instead of steps 4 to 7.

   This writes `<name>.pdf` and lists layout problems. Fix each one in the HTML and print again. Done when it says `The layout check found no problems.`
5. **Look at every page as an image.** The check does not see everything. If you cannot open a PDF directly, convert it into a temporary folder with `pdftoppm -r 80 -png <name>.pdf <folder>/page`, or without Poppler:

   ```sh
   uv run --with pymupdf python -c "import sys, pymupdf; [p.get_pixmap(dpi=80).save(f'{sys.argv[2]}/page-{p.number + 1}.png') for p in pymupdf.open(sys.argv[1])]" <name>.pdf <folder>
   ```

   Done when no page has cut-off or overlapping text, or a large gap that moving a section would close.
6. **Compare the finished text with the sources again**, every number, name and claim. Correct what is wrong and print once more. Done when the user's request is fully answered and each claim is either confirmed or marked as not confirmed.
7. **Give the user the path of the PDF**, and say what you could not verify.

## Without Node or Chrome

The page then opens in the user's browser with a **Save as PDF** button.

1. **Compare the text with the sources**, every number, name and claim. No check runs here, so also make sure that no sample text is left, that every icon is in the list below, and that diagrams follow the grid in `DIAGRAMS.md`.
2. **Join the three files** in this order. The result needs nothing else, except local images next to it:

   ```sh
   cat <skill>/assets/fonts.html <skill>/assets/styles.html <name>.html > <name>-print.html
   ```

   In the Windows command prompt: `copy /b <skill>\assets\fonts.html + <skill>\assets\styles.html + <name>.html <name>-print.html`. Do not join them in PowerShell, which can damage the characters.
3. **Open it** with `open` (macOS), `xdg-open` (Linux) or `cmd /c start "" <name>-print.html` (Windows). If you have a browser tool, look at the page yourself too.
4. **Tell the user** the path of the page, to open it in Chrome or Edge if they can, to press **Save as PDF** and follow the hint next to it, and to look at the preview, because you have not seen the printed pages. Firefox leaves out the page numbers and can leave a heading alone at the end of a page. For a change, edit `<name>.html` and join the files again.

## Writing

A reader who has five minutes should understand every page.

- **Order:** main message, summary, details, findings, next steps, limits.
- **Once:** say each fact in one place. A table or diagram replaces the paragraph that would repeat it.
- **Short:** aim for 25 words in a table cell or list item, and 30 in a paragraph. Start a finding with one bold sentence, then give its evidence in one or two.
- **Findings:** use the table from the template, with a level, the evidence and an action. The evidence names a file, number or date.
- **Claims:** mark a cause that is not confirmed, and say what was not checked.
- **Colour:** text, cards and tables stay grey. Status colours mean something: green is good, orange needs care, red failed, blue is information.
- **Secrets:** leave out keys, internal addresses and personal data unless the user asks for them. A PDF gets forwarded.

## Parts

The template shows the markup of the common parts.

| Part | Markup | Use |
| --- | --- | --- |
| Heading | `.brand`, `h1`, `p.subtitle` | Once, at the top. `.brand` is the user's product or team, with its logo as an `img` or `svg` if there is one |
| Banner | `.banner` with `info`, `warning`, `error` or `neutral` | `info`: the main message. `warning`: an open issue or a limit. `error`: a failure. `neutral`: a note. At most two on a page, or none stands out |
| Card | `.card` > `.card-body`, with an optional `.card-header` first | Around every table and figure |
| Table | `td.label` for name and value rows, `.num` for numbers, `.nowrap` for short text that must stay on one line, `.break` for long URLs, paths and hashes, which otherwise push the next columns off the page | A header row goes in `thead`, so it repeats on each page |
| Badge | `.badge`, plain or with `info`, `success`, `warning` or `error` | A status, always as a word. Plain is for "not started" |
| Good results | `ul.checks` | Each item starts with an icon |
| Icon | `<svg class="icon blue"><use href="#i-clock"/></svg>` | Before a row name, in a banner or in `ul.checks`. Colours: `blue`, `green`, `orange`, `red`, `purple`, `teal`, `grey` |
| Text | `h3`, `p`, `ul`, `ol`, `a`, `code`, `pre`, `blockquote`, `img` | Styled without classes |

Icons: `info`, `success`, `warning`, `error`, `calendar`, `clock`, `next`, `undo`, `target`, `flag`, `user`, `money`, `mail`, `chart`, `file`, `link`, `code`, `app`, `database`, `globe`, `lock`. For another one, add an `<svg width="0" height="0">` to the body with a `<symbol id="i-name" viewBox="0 0 16 16">`, drawn as lines 1.5 wide.

## Page breaks

Chrome fills the pages and numbers them, so let the sections follow each other. Cards, banners, figures, paragraphs and table rows stay whole, and a card that does not fit moves to the next page.

- **Table longer than about half a page:** add `split` to its `.card`, so it continues on the next page.
- **Large gap at the end of a page:** move a short section or paragraph from below into it.
- **Section on a new page:** `<h2 class="new-page">`, only when the page before it is nearly full or the user asks.

## Changes for one document

The `<style>` in the template's head wins over the built-in styles. The defaults are tuned for print, so change them only for the paper size and the user's brand:

```css
@page { size: A4 landscape }          /* or letter */
:root { --quirk-brand: #6d28d9; --quirk-text-link: #6d28d9 }
```

If the user's project has its own `--quirk-*` values, copy them here. All names are in [`assets/styles.html`](assets/styles.html). Scripts in the document do not run.
