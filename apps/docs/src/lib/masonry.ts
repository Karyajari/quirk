/**
 * Stacks the items of a grid into its columns without gaps. An item keeps its column when its height changes, so it never
 * jumps away while someone uses it.
 *
 * This also runs as an inline script while the page loads. It is sent as text, so it must not use anything from outside
 * the function.
 */
export function stackItems(grid: HTMLElement) {
  const gap = 16;
  // The same as `auto-fill` in the styles of the grid. Its computed columns are no help: they include one that an item still
  // asks for after the window got narrower.
  const minWidth = 340;
  const count = Math.max(1, Math.floor((grid.clientWidth + gap) / (minWidth + gap)));
  const isNew = grid.dataset.columns !== String(count);
  const items = Array.from(grid.children) as HTMLElement[];
  const heights = items.map((item) => Math.ceil(item.getBoundingClientRect().height) + gap);
  const columns = Array.from({ length: count }, () => 0);
  items.forEach((item, index) => {
    const height = heights[index] ?? 0;
    if (isNew) {
      const shortest = columns.indexOf(Math.min(...columns));
      columns[shortest] = (columns[shortest] ?? 0) + height;
      item.style.gridColumnStart = String(shortest + 1);
    }
    // The rows are one pixel high.
    item.style.gridRowEnd = `span ${height}`;
  });
  grid.dataset.columns = String(count);
}
