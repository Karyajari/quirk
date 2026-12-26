import { colors, radius, space } from '@quirk-ui/react/tokens.stylex';
import * as stylex from '@stylexjs/stylex';
import type { ReactNode } from 'react';

const styles = stylex.create({
  frame: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    alignContent: 'center',
    justifyContent: 'center',
    gap: space['--quirk-space-3'],
    minHeight: 160,
    marginBlockStart: { default: 24, ':first-child': 0 },
    padding: space['--quirk-space-6'],
    borderRadius: radius['--quirk-radius-xl'],
    backgroundColor: colors['--quirk-canvas'],
    color: colors['--quirk-text'],
    boxShadow: `0 0 0 1px ${colors['--quirk-line']}`,
  },
  // Holds examples that fill a page, and keeps their fixed or sticky parts inside.
  page: { display: 'block', padding: 0, minHeight: 0, overflow: 'hidden', transform: 'translateZ(0)' },
});

/** Live example. `lib/remark-examples.ts` passes the component and adds its source below. */
export function Preview({ name, page = false, children }: { name: string; page?: boolean; children: ReactNode }) {
  return (
    <div {...stylex.props(styles.frame, page && styles.page)} data-example={name}>
      {children}
    </div>
  );
}
