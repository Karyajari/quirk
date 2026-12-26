import { type } from '@quirk-ui/react/tokens.stylex';
import * as stylex from '@stylexjs/stylex';
import { useEffect, useRef } from 'react';
import { enterCursors } from '@/lib/cursor-entrance';
import { cursorPath, handEase, type Point } from '@/lib/cursor-path';

/** The part of the form that the cursors operate after they put it in place. */
export interface ReleaseValues {
  date: Date | undefined;
  traffic: number;
  rollback: boolean;
}

export const FINISHED: ReleaseValues = { date: new Date(2027, 0, 14), traffic: 25, rollback: true };
const EMPTY: ReleaseValues = { date: undefined, traffic: 0, rollback: false };

const agents = [
  { name: 'Layout', color: '#f9b4c6' },
  { name: 'Copy', color: '#fcc79b' },
  { name: 'Dates', color: '#9fe0bf' },
  { name: 'Data', color: '#a5cffb' },
  { name: 'Controls', color: '#cabdfb' },
];

// The cursors hover a little while they wait.
const hover = stylex.keyframes({ to: { translate: '5px -9px' } });
// Without the app nobody would take the cursors away again, so they leave when the card shows up by itself.
const keep = stylex.keyframes({ from: { opacity: 1 }, to: { opacity: 1 } });

const styles = stylex.create({
  layer: { opacity: 0, animationName: { default: keep, '@media (prefers-reduced-motion: reduce)': 'none' }, animationDuration: '1ms', animationDelay: '5s', animationFillMode: 'backwards' },
  cursor: { position: 'absolute', zIndex: 1, top: 0, insetInlineStart: 0, opacity: 0, pointerEvents: 'none' },
  hand: { transformOrigin: '0 0', animationName: hover, animationDuration: '1.6s', animationTimingFunction: 'ease-in-out', animationIterationCount: 'infinite', animationDirection: 'alternate' },
  arrow: { display: 'block', filter: 'drop-shadow(0 1px 2px rgb(0 0 0 / 0.2))' },
  name: (color: string) => ({ position: 'absolute', top: 18, left: 14, paddingBlock: 2, paddingInline: 8, borderRadius: 10, backgroundColor: color, color: '#262626', fontSize: type['--quirk-text-xs'], lineHeight: '16px', fontWeight: 500, whiteSpace: 'nowrap', boxShadow: '0 1px 2px rgb(0 0 0 / 0.12)' }),
});

/** Plays the scene on the parts marked with `data-build`. The result settles when all cursors are gone. */
function build(card: HTMLElement, layer: HTMLElement, onChange: (values: Partial<ReleaseValues>) => void) {
  const animations: Animation[] = [];
  const animate = (element: Element, frames: Keyframe[], options: KeyframeAnimationOptions) => {
    const animation = element.animate(frames, { fill: 'both', ...options });
    animations.push(animation);
    return animation;
  };
  const find = (selector: string) => {
    const element = card.querySelector(selector);
    if (!element) throw new Error(`The release form has no ${selector}.`);
    return element;
  };
  // Measured each time, because the page can scroll in between.
  const pointIn = (element: Element, x = 0.5, y = 0.5): Point => {
    const [box, origin] = [element.getBoundingClientRect(), card.getBoundingClientRect()];
    return { x: box.left - origin.left + box.width * x, y: box.top - origin.top + box.height * y };
  };
  const screenPoint = (x: number, y: number): Point => {
    const origin = card.getBoundingClientRect();
    return { x: window.innerWidth * x - origin.left, y: window.innerHeight * y - origin.top };
  };

  /** A pause that stops with the scene. */
  const rest = (duration: number) => animate(card, [], { duration }).finished;
  // For a card that was not in view when the page loaded.
  enterCursors(layer);
  const crew = Array.from(layer.children, (cursor, index) => {
    const color = agents[index]?.color ?? '';
    const hand = cursor.firstElementChild ?? cursor;
    let at: Point = { x: 0, y: 0 };

    const travel = async (to: Point, { bend = (Math.random() - 0.5) * 0.3, carry, onStep }: { bend?: number; carry?: (path: Point[], timing: KeyframeAnimationOptions) => void; onStep?: (along: number) => void } = {}) => {
      const path = cursorPath(at, to, bend);
      const timing = { duration: Math.min(650 + Math.hypot(to.x - at.x, to.y - at.y) * 0.9, 1500) };
      at = to;
      const move = animate(cursor, path.map(({ x, y }) => ({ translate: `${x}px ${y}px` })), timing);
      carry?.(path, timing);
      const step = () => {
        if (move.playState !== 'running') return;
        onStep?.(handEase(move.effect?.getComputedTiming().progress ?? 0));
        requestAnimationFrame(step);
      };
      if (onStep) step();
      await move.finished;
      onStep?.(1);
    };
    const tap = () => animate(hand, [{ scale: 1 }, { scale: 0.8 }, { scale: 1 }], { duration: 280, easing: 'ease-out' }).finished;
    const letGo = (part: Element) => {
      animate(part, [{ outlineColor: color }, { outlineColor: 'transparent' }], { duration: 700, easing: 'ease-out' });
      return tap();
    };
    return {
      travel,
      tap,
      /** Takes over from the entrance: the cursor starts from where it is, and stops hovering. */
      start() {
        const { left, top } = cursor.getBoundingClientRect();
        const origin = card.getBoundingClientRect();
        at = { x: left - origin.left, y: top - origin.top };
        animate(hand, [{ translate: getComputedStyle(hand).translate }, { translate: '0px 0px' }], { duration: 300, easing: 'ease-out' });
      },
      /** Drags a rectangle open, from the first corner of the card to the last one. */
      async draw(part: Element) {
        const end = pointIn(card, 1, 1);
        await travel(end, { bend: 0, carry: (path, timing) => animate(part, path.map(({ x, y }) => ({ opacity: 1, width: `${x}px`, height: `${y}px`, outlineColor: color })), timing) });
        await letGo(part);
      },
      /** Arrives with a part, which shows up on the last stretch and stays under the cursor. */
      async bring(name: string, x = 0.5, y = 0.5) {
        const part = find(`[data-build=${name}]`);
        const to = pointIn(part, x, y);
        await travel(to, {
          carry: (path, timing) =>
            animate(
              part,
              path.map((point) => {
                const [left, top] = [point.x - to.x, point.y - to.y];
                return { translate: `${left}px ${top}px`, opacity: Math.max(1 - Math.hypot(left, top) / 220, 0), outlineColor: color };
              }),
              timing,
            ),
        });
        await letGo(part);
      },
      leave: () => {
        animate(cursor, [{ opacity: 1 }, { opacity: 0 }], { duration: 600, delay: 400 });
        return travel(screenPoint(Math.random(), Math.random()));
      },
    };
  });

  const play = async () => {
    const [layout, copy, dates, data, controls] = crew;
    if (!layout || !copy || !dates || !data || !controls) return;
    onChange(EMPTY);
    // Everybody arrives first.
    await Promise.all([...layer.children].flatMap((cursor) => cursor.getAnimations()).map((animation) => animation.finished));
    layout.start();
    await layout.travel({ x: 0, y: 0 });
    await layout.tap();
    // The others start one after the other while the card is being drawn, so it is there when they bring something.
    await Promise.all([
      (async () => {
        await layout.draw(find('[data-build=card]'));
        for (const line of card.querySelectorAll('[data-build=line]')) {
          // The fade ends at the colour from the styles, which the paused animation covers.
          line.getAnimations().forEach((animation) => animation.cancel());
          animate(line, [{ borderColor: 'transparent' }, {}], { duration: 300 });
        }
        await rest(300);
        await layout.bring('publish');
        await layout.leave();
      })(),
      (async () => {
        await rest(150);
        copy.start();
        await copy.bring('title', 0.9);
        await rest(700);
        await copy.bring('rollback', 0.5);
        await copy.travel(pointIn(find('[role=switch]')));
        onChange({ rollback: true });
        await copy.tap();
        await copy.leave();
      })(),
      (async () => {
        await rest(400);
        dates.start();
        await dates.bring('calendar', 0.5, 0.08);
        await rest(400);
        await dates.travel(pointIn(find('[data-day="2027-01-14"]')));
        onChange({ date: FINISHED.date });
        await dates.tap();
        await dates.leave();
      })(),
      (async () => {
        await rest(1000);
        data.start();
        await data.bring('checks', 0.5, 0.12);
        await rest(400);
        await data.bring('minutes');
        await data.leave();
      })(),
      (async () => {
        await rest(700);
        controls.start();
        await controls.bring('region');
        await rest(300);
        await controls.bring('traffic', 0.4, 0.3);
        const thumb = find('[data-build=traffic] [data-index]');
        const from = pointIn(thumb);
        await controls.travel(from);
        await controls.tap();
        const way = (thumb.parentElement?.offsetWidth ?? 0) - thumb.getBoundingClientRect().width;
        await controls.travel({ x: from.x + (way * FINISHED.traffic) / 100, y: from.y }, { bend: 0, onStep: (along) => onChange({ traffic: Math.round(FINISHED.traffic * along) }) });
        await controls.tap();
        await controls.leave();
      })(),
    ]);
  };
  return { finished: play(), cancel: () => animations.forEach((animation) => animation.cancel()) };
}

/** Five cursors that put the card together when it comes into view. Any use of the card finishes it at once. */
export function ReleaseBuilders({ onChange }: { onChange: (values: Partial<ReleaseValues>) => void }) {
  const cursors = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const layer = cursors.current;
    const card = layer?.parentElement;
    if (!card) return;
    // CSS hides the parts for a few seconds at most, in case this script never runs. Pausing keeps them hidden for longer.
    // There is nothing to pause with reduced motion or when the script is late, and then the card is just there.
    const hiding = [...card.querySelectorAll('[data-build]')].flatMap((part) => part.getAnimations());
    if (hiding.length === 0) return;
    hiding.forEach((animation) => animation.pause());

    let scene: ReturnType<typeof build> | undefined;
    const listeners = new AbortController();
    const stop = () => {
      listeners.abort();
      observer.disconnect();
      scene?.cancel();
    };
    const finish = () => {
      onChange(FINISHED);
      stop();
      hiding.forEach((animation) => animation.cancel());
      layer.getAnimations({ subtree: true }).forEach((animation) => animation.cancel());
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        scene = build(card, layer, onChange);
        scene.finished.then(finish, (error: unknown) => {
          // Cancelling ends it with an AbortError.
          if (listeners.signal.aborted) return;
          console.error('The release form was not built by its cursors.', error);
          finish();
        });
      },
      { threshold: 0.3 },
    );
    observer.observe(card);
    for (const event of ['pointerdown', 'focusin']) card.addEventListener(event, finish, { capture: true, signal: listeners.signal });
    return stop;
  }, [onChange]);
  return (
    <>
      <div ref={cursors} data-build="cursors" aria-hidden="true" suppressHydrationWarning {...stylex.props(styles.layer)}>
        {agents.map(({ name, color }) => (
          <div key={name} {...stylex.props(styles.cursor)}>
            <div {...stylex.props(styles.hand)}>
              <svg width="20" height="22" viewBox="0 0 20 22" {...stylex.props(styles.arrow)}>
                <path d="M1.500 1.500l5.200 17 3.500-7 7.300-3z" fill={color} stroke="#fff" strokeWidth="1.500" strokeLinejoin="round" />
              </svg>
              <span {...stylex.props(styles.name(color))}>{name}</span>
            </div>
          </div>
        ))}
      </div>
      {/* Browsers only run it from the page they load. React complains about scripts it renders later, hence the other type. */}
      <script type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: `(${enterCursors.toString()})(document.currentScript.previousElementSibling)` }} />
    </>
  );
}
