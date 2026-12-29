// Runs in the report before it is printed, and lists problems that are easy to miss on the page images.
// render.mjs defines `page` (size of the printed area in pixels) and `samples` (sentences of the template).
await document.fonts.ready;
document.body.style = `width: ${page.width}px; max-width: none; margin: 0`;

const problems = new Set();
const name = (text) => {
  const clean = text.replace(/\s+/g, ' ').trim();
  return `"${clean.length > 50 ? `${clean.slice(0, 50)}…` : clean}"`;
};
const all = (selector, root = document) => Array.from(root.querySelectorAll(selector));
const overlap = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1;
const holds = (outer, x, y, inset = 0) => x > outer.left + inset && x < outer.right - inset && y > outer.top + inset && y < outer.bottom - inset;

for (const element of all('p, li, td, h1, h2')) {
  if (samples.includes(element.textContent.replace(/\s+/g, ' ').trim())) problems.add(`Sample text from the template is still there: ${name(element.textContent)}.`);
}

for (const [selector, limit] of [
  ['td', 45],
  ['li', 45],
  ['p', 80],
]) {
  for (const element of all(selector)) {
    const words = element.textContent.trim().split(/\s+/).length;
    if (words > limit) problems.add(`${words} words in one ${{ td: 'table cell', li: 'list item', p: 'paragraph' }[selector]}: ${name(element.textContent)}. Cut it to ${limit} or fewer, or split it.`);
  }
}

for (const cell of all('td')) {
  const range = document.createRange();
  range.selectNodeContents(cell);
  const lines = range.getBoundingClientRect().height / parseFloat(getComputedStyle(cell).lineHeight);
  if (cell.clientWidth < 160 && lines > cell.textContent.trim().split(/\s+/).length + 0.5) problems.add(`A column is so narrow that it breaks words: ${name(cell.textContent)}. Use class="nowrap" there, or fewer columns.`);
}

for (const body of all('.card-body')) {
  if (body.scrollWidth > body.clientWidth + 1) problems.add(`A card is wider than the page and gets cut off: ${name(body.innerText)}. Use class="break" on cells with long URLs or paths, or fewer columns.`);
}
for (const card of all('.card:not(.split)')) {
  const table = card.querySelector('table');
  if (table && card.getBoundingClientRect().height > page.height / 2) problems.add(`A table is longer than half a page: ${name(table.innerText)}. Add class="split" to its card.`);
}

let start = 0;
for (const heading of all('.new-page')) {
  const top = heading.getBoundingClientRect().top + scrollY;
  const filled = ((top - start) / page.height) % 1;
  if (filled > 0.02 && filled < 0.75) problems.add(`The page before ${name(heading.textContent)} is only about ${Math.round(filled * 100)}% full. Remove class="new-page" from that heading.`);
  start = top;
}

for (const svg of all('svg:has(text)')) {
  const frame = svg.getBoundingClientRect();
  const texts = all('text', svg)
    .filter((text) => text.textContent.trim())
    .map((text) => ({ label: name(text.textContent), area: text.getBoundingClientRect() }));
  const boxes = all('.box', svg).map((box) => box.getBoundingClientRect());

  texts.forEach(({ label, area }, index) => {
    if (area.left < frame.left - 1 || area.right > frame.right + 1 || area.top < frame.top - 1 || area.bottom > frame.bottom + 1) problems.add(`In a figure, ${label} runs out of the drawing.`);
    for (const other of texts.slice(index + 1)) if (overlap(area, other.area)) problems.add(`In a figure, ${label} overlaps ${other.label}.`);
    for (const box of boxes) {
      const inside = holds(box, (area.left + area.right) / 2, (area.top + area.bottom) / 2);
      if (inside && (area.left < box.left + 2 || area.right > box.right - 2)) problems.add(`In a figure, ${label} is wider than its box.`);
      if (!inside && overlap(area, box)) problems.add(`In a figure, ${label} runs into a box.`);
    }
  });

  for (const arrow of all('.arrow', svg)) {
    const matrix = arrow.getScreenCTM();
    const length = arrow.getTotalLength();
    const points = Array.from({ length: Math.ceil(length / 2) + 1 }, (_, index) => arrow.getPointAtLength(Math.min(index * 2, length)).matrixTransform(matrix));
    for (const { label, area } of texts) if (points.some(({ x, y }) => holds(area, x, y, 1.5))) problems.add(`In a figure, an arrow runs through ${label}.`);
    if (boxes.some((box) => points.some(({ x, y }) => holds(box, x, y, 4)))) problems.add(`In a figure, the arrow d="${arrow.getAttribute('d')}" runs into a box. End it 2 units before the edge, and lead it around the other boxes.`);
  }
}

document.documentElement.dataset.problems = encodeURIComponent(JSON.stringify([...problems]));
