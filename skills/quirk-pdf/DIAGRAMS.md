# Diagrams and charts

Both are SVG written by hand inside `<figure class="card"><div class="card-body">`. Draw on a grid 620 units wide, which is close to its printed width in pixels, so the text has the same size in every figure. Set the last number of `viewBox` to the lowest edge plus 2. Give every `<svg>` `role="img"` and an `aria-label` that says in one sentence what it shows.

`text` is centred on its `x`. Add `class="left"` to start there or `class="right"` to end there, and `small` for notes and labels.

`render.mjs` measures the figure and reports text that leaves its box, overlaps, or has an arrow through it.

## Diagram

1. **List the parts and links** before you draw, at most 10 boxes. Two parts that always act together share a box.
2. **Place the boxes on this grid**, so that linked boxes are neighbours. Rows start 92 units apart, and a box is 54 high.

   | Columns | Box width | Left edges | Use |
   | --- | --- | --- | --- |
   | 3 | 140 | 1, 240, 479 | Links have labels |
   | 4 | 137 | 1, 162, 322, 482 | Steps of a process, without labels |

3. **Draw the arrows** between neighbours as straight lines, from edge to edge, ending 2 units before the box. A longer link goes through the empty space between the rows or columns.
4. **Label an arrow** in the space beside it: above a horizontal one, and 8 units to the right of a vertical one with `class="small left"`.

How parts connect, in 3 columns:

```html
<figure class="card"><div class="card-body"><svg viewBox="0 0 620 148" role="img" aria-label="The shop sends orders to the API, which saves them to PostgreSQL and queues emails for the worker">
  <rect class="box" x="1" y="1" width="140" height="54" rx="6"/>
  <text x="71" y="25">Shop</text><text class="small" x="71" y="42">web and app</text>
  <rect class="box blue" x="240" y="1" width="140" height="54" rx="6"/>
  <text x="310" y="25">API</text><text class="small" x="310" y="42">checks the order</text>
  <rect class="box" x="479" y="1" width="140" height="54" rx="6"/>
  <text x="549" y="25">PostgreSQL</text><text class="small" x="549" y="42">orders and customers</text>
  <rect class="box" x="240" y="93" width="140" height="54" rx="6"/>
  <text x="310" y="117">Worker</text><text class="small" x="310" y="134">sends the emails</text>

  <path class="arrow" d="M141 28 H238"/><text class="small" x="190" y="21">sends an order</text>
  <path class="arrow" d="M380 28 H477"/><text class="small" x="429" y="21">saves it</text>
  <path class="arrow" d="M310 55 V91"/><text class="small left" x="318" y="77">queues an email</text>
</svg></div></figure>
```

A process, in 4 columns. A second row runs back from right to left:

```html
<figure class="card"><div class="card-body"><svg viewBox="0 0 620 148" role="img" aria-label="A change goes from pull request through checks, review and merge to a build and a release">
  <rect class="box" x="1" y="1" width="137" height="54" rx="6"/><text x="69" y="25">Pull request</text><text class="small" x="69" y="42">by the author</text>
  <rect class="box" x="162" y="1" width="137" height="54" rx="6"/><text x="230" y="25">Checks</text><text class="small" x="230" y="42">3 jobs</text>
  <rect class="box" x="322" y="1" width="137" height="54" rx="6"/><text x="390" y="25">Review</text><text class="small" x="390" y="42">one approval</text>
  <rect class="box" x="482" y="1" width="137" height="54" rx="6"/><text x="550" y="25">Merge</text><text class="small" x="550" y="42">to main</text>
  <rect class="box" x="482" y="93" width="137" height="54" rx="6"/><text x="550" y="117">Build</text><text class="small" x="550" y="134">about 4 minutes</text>
  <rect class="box green" x="322" y="93" width="137" height="54" rx="6"/><text x="390" y="117">Release</text><text class="small" x="390" y="134">live for everyone</text>
  <path class="arrow" d="M138 28 H160"/><path class="arrow" d="M299 28 H320"/><path class="arrow" d="M459 28 H480"/>
  <path class="arrow" d="M550 55 V91"/><path class="arrow" d="M482 120 H461"/>
</svg></div></figure>
```

| Part | Markup |
| --- | --- |
| Box | `rect.box`. Add `blue`, `green`, `orange` or `red` only when the colour has a meaning |
| Frame around boxes | `rect.group`, written before the boxes it holds, or it covers them. Its name is `text.small.left` in the top corner, 8 units above the boxes |
| Arrow | `path.arrow`, with a point for each corner: `d="M141 28 H190 V120 H238"`. Add `dashed` for an optional or indirect link |

A letter at 12px is about 6.5 units wide, and 5.5 units in `small`: a box 140 wide holds about 20 letters, or 24 small ones.

## Chart

Calculate the coordinates from the data with a script, so the shapes match the numbers. Write the value at each bar, because a PDF has no tooltips.

Colour stands for the series. Bars that show one measure are one series, so all have `var(--quirk-chart-1)`. For more series, continue to `var(--quirk-chart-8)` in that order, because neighbours stay apart for colour-blind readers, and name each one in the figure.

Compare categories with horizontal bars. Row `i`, counted from 0, has its bar at `y = 28 * i + 4`, its texts at `y = 28 * i + 18`, and the width `440 * value / largest value`. The height of the `viewBox` is `28 * rows`.

```html
<figure class="card"><div class="card-header">Orders per channel, thousands</div><div class="card-body"><svg viewBox="0 0 620 84" role="img" aria-label="The web shop has 100 thousand orders, the app 60 and phone 40">
  <text class="right" x="110" y="18">Web shop</text><rect x="120" y="4" width="440" height="20" style="fill: var(--quirk-chart-1)"/><text class="left" x="568" y="18">100</text>
  <text class="right" x="110" y="46">App</text><rect x="120" y="32" width="264" height="20" style="fill: var(--quirk-chart-1)"/><text class="left" x="392" y="46">60</text>
  <text class="right" x="110" y="74">Phone</text><rect x="120" y="60" width="176" height="20" style="fill: var(--quirk-chart-1)"/><text class="left" x="304" y="74">40</text>
</svg></div></figure>
```

For values over time, use columns or a line with time from left to right, and a `path.axis` as the base line.
