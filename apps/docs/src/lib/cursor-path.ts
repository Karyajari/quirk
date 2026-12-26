export interface Point {
  x: number;
  y: number;
}

const SAMPLES = 40;

/** How far along the way a hand is: it starts softly and slows down before the target. */
export const handEase = (time: number) => 1 - (1 - time * time * (3 - 2 * time)) ** 2;

/** Points at equal moments on the way of a cursor. `bend` is the height of the arc as a part of the distance. */
export function cursorPath(from: Point, to: Point, bend: number): Point[] {
  const [dx, dy] = [to.x - from.x, to.y - from.y];
  return Array.from({ length: SAMPLES + 1 }, (_, index) => {
    const along = handEase(index / SAMPLES);
    const aside = 4 * along * (1 - along) * bend;
    return { x: from.x + dx * along - dy * aside, y: from.y + dy * along + dx * aside };
  });
}
