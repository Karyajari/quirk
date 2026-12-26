'use client';

import * as stylex from '@stylexjs/stylex';
import type { ComponentProps } from 'react';
import { styleProps, type Styled } from './style-props.js';
import { colors } from './tokens.stylex.js';

const TAIL = '400px';
// The tip reaches the far side a little before the end. The last part of the scroll moves the tail out too.
const advance = stylex.keyframes({ '0%': { translate: '-100%' }, '90%': { translate: '0' }, '100%': { translate: TAIL } });

const styles = stylex.create({
  // Starts on the edge of the bar and cuts off the glow above it and beside it.
  // `clip` and not `hidden`: `hidden` would make this the scroll container that the line follows.
  root: { position: 'absolute', top: '100%', insetInline: 0, height: 10, overflow: 'clip', pointerEvents: 'none', color: colors['--quirk-text-link'], scale: { default: null, ':dir(rtl)': '-1 1' } },
  // The start position also hides the line when nothing scrolls and in browsers without scroll timelines.
  line: {
    height: '100%',
    translate: '-100%',
    animationName: advance,
    animationTimingFunction: 'linear',
    animationFillMode: 'both',
    animationTimeline: 'scroll()',
    // One pixel, so it covers the border of the bar exactly. The tail fades out, so the border shows again behind it.
    backgroundImage: `linear-gradient(to right, transparent calc(100% - ${TAIL}), currentColor)`,
    backgroundSize: '100% 1px',
    backgroundRepeat: 'no-repeat',
  },
  glow: {
    height: '100%',
    backgroundImage: 'linear-gradient(color-mix(in oklch, currentColor 40%, transparent), color-mix(in oklch, currentColor 12%, transparent) 45%, transparent)',
    maskImage: 'linear-gradient(to right, transparent calc(100% - 200px), black calc(100% - 12px), transparent)',
  },
});

export type ReadingProgressProps = Styled<Omit<ComponentProps<'div'>, 'children'>>;

/** Glowing line on the bottom edge of a sticky bar that shows how far the reader has scrolled and leaves at the end. Set `color` to change it. */
export function ReadingProgress({ sx, className, style, ...props }: ReadingProgressProps) {
  return (
    <div aria-hidden="true" {...props} {...styleProps([styles.root, sx], className, style)}>
      <div {...stylex.props(styles.line)}>
        <div {...stylex.props(styles.glow)} />
      </div>
    </div>
  );
}
