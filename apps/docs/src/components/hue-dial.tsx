import { colors, radius } from '@quirk-ui/react/tokens.stylex';
import * as stylex from '@stylexjs/stylex';
import { useEffect, useImperativeHandle, useRef, useState, type PointerEvent, type Ref } from 'react';
import { LogoMark } from './logo';

// The particle comes round its orbit once and lands where the logo has it.
const arrive = stylex.keyframes({ from: { rotate: '-200deg' }, to: { rotate: '0deg' } });

/** Degrees at a moment of the nudge, from 0 to 1: a knob that somebody flicked and that swings back. */
const swing = (progress: number) => 52 * Math.sin(3 * Math.PI * progress) * (1 - progress) ** 2;

/** Milliseconds in which the dial makes up two thirds of its distance to the pointer. */
const LAG = 80;
const reducesMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const wrap = (degrees: number) => ((degrees % 360) + 360) % 360;

const styles = stylex.create({
  root: {
    position: 'relative',
    width: '100%',
    aspectRatio: '1',
    borderRadius: radius['--quirk-radius-full'],
    cursor: { default: 'grab', ':active': 'grabbing' },
    // A finger can still scroll the page from here.
    touchAction: 'pan-y',
    userSelect: 'none',
    boxShadow: { default: 'none', ':has(:focus-visible)': `0 0 0 2px ${colors['--quirk-brand']}` },
    animationName: { default: arrive, '@media (prefers-reduced-motion: reduce)': 'none' },
    animationDuration: '1.4s',
    animationTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
  },
  mark: { display: 'block', width: '100%', height: '100%', overflow: 'visible' },
  turn: (turn: number) => ({ rotate: `${turn}deg` }),
  orbit: { stroke: colors['--quirk-line'], strokeWidth: 0.12 },
  range: { position: 'absolute', inset: 0, width: '100%', height: '100%', margin: 0, opacity: 0, pointerEvents: 'none' },
});

/** The logo as a dial. Dragging and the arrow keys both turn it. */
export function HueDial({ ref, turn, onTurn }: { ref?: Ref<{ reset: () => void }>; turn: number; onTurn: (turn: number) => void }) {
  const lastAngle = useRef<number>(undefined);
  // Not wrapped at 360, so the dial never takes the long way round.
  const target = useRef(0);
  const glide = useRef(0);
  const [isTouched, setTouched] = useState(false);
  // Shows what the dial does by turning it, three times or until somebody takes over. Starts when the release form is built.
  useEffect(() => {
    if (isTouched || reducesMotion()) return;
    let frame = 0;
    const timers = [10500, 14700, 18900].map((delay) =>
      setTimeout(() => {
        const start = performance.now();
        const step = (now: number) => {
          const progress = Math.min(Math.max(now - start, 0) / 1800, 1);
          onTurn(wrap(swing(progress)));
          if (progress < 1) frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
      }, delay),
    );
    return () => {
      timers.forEach(clearTimeout);
      cancelAnimationFrame(frame);
    };
  }, [isTouched, onTurn]);
  const stop = () => {
    cancelAnimationFrame(glide.current);
    glide.current = 0;
  };
  useEffect(() => stop, []);
  /** Turns the dial towards the target, quickly at first and then slower. */
  const follow = () => {
    if (glide.current) return;
    let shown = turn;
    // The nearest way from the wrapped angle to the target.
    shown += Math.round((target.current - shown) / 360) * 360;
    let last = performance.now();
    const step = (now: number) => {
      shown += (target.current - shown) * (reducesMotion() ? 1 : 1 - Math.exp(-Math.max(now - last, 0) / LAG));
      last = now;
      const isThere = Math.abs(target.current - shown) < 0.05;
      onTurn(wrap(isThere ? target.current : shown));
      glide.current = isThere ? 0 : requestAnimationFrame(step);
    };
    glide.current = requestAnimationFrame(step);
  };
  useImperativeHandle(ref, () => ({
    reset() {
      setTouched(true);
      target.current = Math.round((glide.current ? target.current : turn) / 360) * 360;
      follow();
    },
  }));
  const angleOf = (event: PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    return (Math.atan2(event.clientY - box.top - box.height / 2, event.clientX - box.left - box.width / 2) * 180) / Math.PI;
  };
  const release = () => {
    if (lastAngle.current === undefined) return;
    lastAngle.current = undefined;
    // Whole degrees, so 0 gives the shipped colours again.
    target.current = Math.round(target.current);
    follow();
  };
  return (
    <div
      {...stylex.props(styles.root)}
      onPointerDown={(event) => {
        setTouched(true);
        event.currentTarget.setPointerCapture(event.pointerId);
        lastAngle.current = angleOf(event);
        stop();
        target.current = turn;
      }}
      onPointerMove={(event) => {
        if (lastAngle.current === undefined) return;
        const angle = angleOf(event);
        // Crossing the left side jumps from 180 to -180.
        target.current += wrap(angle - lastAngle.current + 180) - 180;
        lastAngle.current = angle;
        follow();
      }}
      onPointerUp={release}
      onPointerCancel={release}
    >
      <svg viewBox="-3 -3 29 29" fill="none" aria-hidden="true" {...stylex.props(styles.mark, styles.turn(turn))}>
        <circle cx="11.5" cy="11.5" r="11.314" {...stylex.props(styles.orbit)} />
        <LogoMark />
      </svg>
      <input type="range" min={0} max={359} value={Math.round(turn) % 360} aria-label="Brand hue" aria-valuetext={`${Math.round(turn) % 360} degrees from emerald`} onFocus={() => setTouched(true)} onChange={(event) => {
          stop();
          onTurn(event.target.valueAsNumber);
        }} {...stylex.props(styles.range)} />
    </div>
  );
}
