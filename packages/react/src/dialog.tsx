'use client';

import { AlertDialog as BaseAlertDialog } from '@base-ui/react/alert-dialog';
import { Dialog as BaseDialog } from '@base-ui/react/dialog';
import * as stylex from '@stylexjs/stylex';
import type { ReactNode } from 'react';
import { Button } from './button.js';
import { CloseIcon } from './icons.js';
import { usePortalContainer } from './portal-container.js';
import { styleProps, type Styled } from './style-props.js';
import { colors, motion, radius, shadow, space, type } from './tokens.stylex.js';

const DESKTOP = '@media (min-width: 640px)';

const styles = stylex.create({
  backdrop: {
    position: 'fixed',
    inset: 0,
    zIndex: 50,
    backgroundColor: colors['--quirk-recessed'],
    transitionProperty: 'opacity',
    transitionDuration: motion['--quirk-duration-base'],
    opacity: { default: 0.8, ':is([data-starting-style], [data-ending-style])': 0 },
  },
  viewport: {
    position: 'fixed',
    inset: 0,
    zIndex: 50,
    display: 'flex',
    justifyContent: 'center',
    alignItems: { default: 'flex-end', [DESKTOP]: 'center' },
    padding: { default: 0, [DESKTOP]: space['--quirk-space-6'] },
  },
  popup: {
    boxSizing: 'border-box',
    display: 'flex',
    flexDirection: 'column',
    width: '100%',
    minHeight: 0,
    maxHeight: { default: '85dvh', [DESKTOP]: '100%' },
    padding: space['--quirk-space-1-5'],
    borderRadius: { default: 0, [DESKTOP]: radius['--quirk-radius-xl'] },
    backgroundColor: colors['--quirk-elevated'],
    color: colors['--quirk-text'],
    fontSize: type['--quirk-text-base'],
    lineHeight: 1.5,
    outline: 'none',
    boxShadow: `0 0 0 1px ${colors['--quirk-hairline']}, ${shadow['--quirk-shadow-lg']}`,
    transitionProperty: 'opacity, transform',
    transitionDuration: motion['--quirk-duration-base'],
    transitionTimingFunction: motion['--quirk-ease'],
    opacity: { default: 1, [DESKTOP]: { default: 1, ':is([data-starting-style], [data-ending-style])': 0 } },
    transform: {
      default: 'none',
      ':is([data-starting-style], [data-ending-style])': 'translateY(100%)',
      [DESKTOP]: { default: 'none', ':is([data-starting-style], [data-ending-style])': 'scale(0.95)' },
    },
  },
  panel: {
    display: 'flex',
    flexDirection: 'column',
    minHeight: 0,
    borderRadius: radius['--quirk-radius-lg'],
    backgroundColor: colors['--quirk-base'],
    boxShadow: `0 0 0 1px ${colors['--quirk-line']}`,
  },
  header: { display: 'flex', flexShrink: 0, alignItems: 'flex-start', justifyContent: 'space-between', gap: space['--quirk-space-4'], padding: space['--quirk-space-4'] },
  title: { margin: 0, fontSize: type['--quirk-text-lg'], lineHeight: 1.4, fontWeight: 500, textWrap: 'pretty' },
  description: { margin: 0, marginBlockStart: space['--quirk-space-1'], color: colors['--quirk-text-subtle'] },
  close: { marginBlock: -4, marginInlineEnd: -6 },
  body: { minHeight: 0, overflowY: 'auto', overscrollBehavior: 'contain', paddingInline: space['--quirk-space-4'], paddingBlockStart: 2, paddingBlockEnd: space['--quirk-space-4'] },
  footer: {
    display: 'flex',
    flexShrink: 0,
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: space['--quirk-space-2'],
    paddingBlockStart: space['--quirk-space-2'],
    paddingBlockEnd: 2,
    paddingInline: 2,
  },
});

const sizes = stylex.create({
  sm: { maxWidth: { default: 'none', [DESKTOP]: 448 } },
  base: { maxWidth: { default: 'none', [DESKTOP]: 576 } },
  lg: { maxWidth: { default: 'none', [DESKTOP]: 672 } },
  xl: { maxWidth: { default: 'none', [DESKTOP]: 768 } },
});

export type DialogProps<Payload = unknown> = BaseDialog.Root.Props<Payload>;

/** Modal window. Holds the open state for the parts inside it. */
export function Dialog<Payload>(props: DialogProps<Payload>) {
  return <BaseDialog.Root {...props} />;
}

export type AlertDialogProps<Payload = unknown> = BaseAlertDialog.Root.Props<Payload>;

/** Dialog that needs an answer: clicking outside does not close it. Uses the same parts as `Dialog`. */
export function AlertDialog<Payload>(props: AlertDialogProps<Payload>) {
  return <BaseAlertDialog.Root {...props} />;
}

export type DialogTriggerProps = BaseDialog.Trigger.Props;

/** Opens the dialog. Style it with `render={<Button />}`. */
export function DialogTrigger(props: DialogTriggerProps) {
  return <BaseDialog.Trigger {...props} />;
}

export type DialogCloseProps = BaseDialog.Close.Props;

/** Closes the dialog. Style it with `render={<Button />}`. */
export function DialogClose(props: DialogCloseProps) {
  return <BaseDialog.Close {...props} />;
}

export type DialogContentProps = Styled<Omit<BaseDialog.Popup.Props, 'title'>> & {
  /** Names the dialog for assistive technology. */
  title: ReactNode;
  description?: ReactNode;
  /** Actions below the panel, usually a cancel and a confirm button. */
  footer?: ReactNode;
  size?: keyof typeof sizes;
  /** Accessible name of the corner close button. Pass `null` to leave the button out. */
  closeLabel?: string | null;
};

export function DialogContent({ title, description, footer, size = 'base', closeLabel = 'Close', children, sx, className, style, ...props }: DialogContentProps) {
  return (
    <BaseDialog.Portal container={usePortalContainer()}>
      <BaseDialog.Backdrop {...stylex.props(styles.backdrop)} />
      <BaseDialog.Viewport {...stylex.props(styles.viewport)}>
        <BaseDialog.Popup {...props} {...styleProps([styles.popup, sizes[size], sx], className, style)}>
          <div {...stylex.props(styles.panel)}>
            <div {...stylex.props(styles.header)}>
              <div>
                <BaseDialog.Title {...stylex.props(styles.title)}>{title}</BaseDialog.Title>
                {description != null && <BaseDialog.Description {...stylex.props(styles.description)}>{description}</BaseDialog.Description>}
              </div>
              {closeLabel !== null && <BaseDialog.Close render={<Button variant="ghost" size="sm" shape="square" aria-label={closeLabel} icon={<CloseIcon />} sx={styles.close} />} />}
            </div>
            {children != null && <div {...stylex.props(styles.body)}>{children}</div>}
          </div>
          {footer != null && <div {...stylex.props(styles.footer)}>{footer}</div>}
        </BaseDialog.Popup>
      </BaseDialog.Viewport>
    </BaseDialog.Portal>
  );
}
