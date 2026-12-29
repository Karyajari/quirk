# Diagrams and charts

Both are SVG written by hand inside `<figure class="card"><div class="card-body">`. Draw on a grid 620 units wide, which is close to its printed width in pixels, so the text has the same size in every figure. Set the last number of `viewBox` to the height you need. Give every `<svg>` `role="img"` and an `aria-label` that says in one sentence what it shows.

`text` is centred on its `x`. Add `class="left"` to start there or `class="right"` to end there, and `small` for notes and labels.

## Diagram

```html
<figure class="card"><div class="card-body"><svg viewBox="0 0 620 122" role="img" aria-label="The web process saves orders to PostgreSQL">
  <rect class="box" x="1" y="42" width="140" height="46" rx="6"/>
  <text x="71" y="62">Shop</text>
  <text class="small" x="71" y="77">sends an order</text>

  <rect class="group" x="200" y="1" width="190" height="120" rx="8"/>
  <text class="small left" x="212" y="19">Web process</text>
  <rect class="box" x="212" y="42" width="166" height="46" rx="6"/>
  <text x="295" y="69">API</text>

  <rect class="box blue" x="479" y="42" width="140" height="46" rx="6"/>
  <text x="549" y="69">PostgreSQL</text>

  <path class="arrow" d="M141 65 H210"/>
  <path class="arrow" d="M378 65 H477"/>
  <text class="small" x="433" y="58">read, write</text>
</svg></div></figure>
```

| Part | Markup |
| --- | --- |
| Box | `rect.box`. Add `blue`, `green`, `orange` or `red` only when the colour has a meaning |
| Frame around boxes | `rect.group`, written before the boxes it holds, or it covers them |
| Arrow | `path.arrow`, with a point for each corner: `d="M141 65 H170 V120 H210"`. End it 2 units before the box. Add `dashed` for an optional or indirect link |

A letter at 12px is about 6.5 units wide, and 5.5 units in `small`. Check that each label fits its box before you print.

## Chart

Calculate the coordinates from the data with a script, so the shapes match the numbers. Use the colours `var(--quirk-chart-1)` to `var(--quirk-chart-8)` in that order: neighbours stay apart for colour-blind readers. Write values on the shapes when they fit, because a PDF has no tooltips. Name each series in the figure when there are two or more.

```html
<figure class="card"><div class="card-header">Orders per month, thousands</div><div class="card-body"><svg viewBox="0 0 620 150" role="img" aria-label="Orders grew from 40 thousand in October to 100 thousand in December">
  <path class="axis" d="M0 125.5 H620"/>
  <g style="fill: var(--quirk-chart-1)">
    <rect x="63" y="85" width="80" height="40"/>
    <rect x="270" y="65" width="80" height="60"/>
    <rect x="477" y="25" width="80" height="100"/>
  </g>
  <text x="103" y="78">40</text><text x="310" y="58">60</text><text x="517" y="18">100</text>
  <text class="small" x="103" y="143">October</text><text class="small" x="310" y="143">November</text><text class="small" x="517" y="143">December</text>
</svg></div></figure>
```
