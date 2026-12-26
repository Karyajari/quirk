/**
 * Shows the cursors one by one at random places on the screen, if the card is in view.
 *
 * This runs as an inline script while the page loads, so visitors see the cursors before the app has started. It is sent
 * as text, so it must not use anything from outside the function.
 */
export function enterCursors(layer: HTMLElement) {
  const box = layer.parentElement?.getBoundingClientRect();
  if (!box || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const inView = Math.min(box.bottom, innerHeight) - Math.max(box.top, 0);
  if (layer.dataset.entered || inView < box.height * 0.3) return;
  layer.dataset.entered = 'true';
  // One in each column of the screen, so random places never end up in one heap.
  const columns = Array.from(layer.children, () => Math.random());
  const order = [...columns].sort();
  Array.from(layer.children).forEach((cursor, index) => {
    const column = order.indexOf(columns[index] ?? 0);
    const x = (innerWidth * (column + 0.15 + Math.random() * 0.6)) / columns.length - box.left;
    const y = innerHeight * (0.1 + Math.random() * 0.75) - box.top;
    const translate = `${x}px ${y}px`;
    cursor.animate(
      [
        { opacity: 0, scale: 0.6, translate: `${x}px ${y + 24}px` },
        { opacity: 1, scale: 1, translate },
      ],
      { duration: 600, delay: 150 + index * 380, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'both' },
    );
  });
}
