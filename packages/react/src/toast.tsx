'use client';

import { useDirection } from '@base-ui/react/direction-provider';
import { Toast as BaseToast } from '@base-ui/react/toast';
import * as stylex from '@stylexjs/stylex';
import { useMemo, type ReactNode } from 'react';
import { Button } from './button.js';
import { CloseIcon, InfoIcon, SuccessIcon, WarningIcon } from './icons.js';
import { Loader } from './loader.js';
import { usePortalContainer } from './portal-container.js';
import { colors, radius, shadow, space, type } from './tokens.stylex.js';

const REDUCED = '@media (prefers-reduced-motion: reduce)';
const DESKTOP = '@media (min-width: 640px)';

const styles = stylex.create({
  viewport: {
    position: 'fixed',
    zIndex: 60,
    insetInlineEnd: { default: 16, [DESKTOP]: 32 },
    bottom: { default: 16, [DESKTOP]: 32 },
    width: { default: 'calc(100% - 32px)', [DESKTOP]: 340 },
    outline: 'none',
  },
  root: {
    '--quirk-toast-height': 'var(--toast-frontmost-height, var(--toast-height))',
    '--quirk-toast-scale': 'max(0, 1 - (var(--toast-index) * 0.1))',
    position: 'absolute',
    insetInlineEnd: 0,
    bottom: 0,
    boxSizing: 'border-box',
    width: '100%',
    height: { default: 'var(--quirk-toast-height)', ':is([data-expanded])': 'var(--toast-height)' },
    // oxlint-disable-next-line @stylexjs/valid-styles -- the rule does not know calc() with a variable.
    zIndex: 'calc(1000 - var(--toast-index))',
    transformOrigin: 'bottom',
    borderRadius: radius['--quirk-radius-xl'],
    backgroundColor: colors['--quirk-base'],
    color: colors['--quirk-text'],
    fontSize: type['--quirk-text-base'],
    lineHeight: 1.5,
    userSelect: 'none',
    outline: 'none',
    boxShadow: {
      default: `0 0 0 1px ${colors['--quirk-line']}, ${shadow['--quirk-shadow-lg']}`,
      ':focus-visible': `0 0 0 2px ${colors['--quirk-brand']}, ${shadow['--quirk-shadow-lg']}`,
    },
    opacity: { default: 1, ':is([data-ending-style], [data-limited])': 0 },
    transitionProperty: { default: 'transform, opacity, height', [REDUCED]: 'opacity' },
    transitionDuration: '500ms, 500ms, 150ms',
    transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
    // Attribute rules share one priority, so exactly one of these may match at a time.
    transform: {
      default:
        'translateX(var(--toast-swipe-movement-x)) translateY(calc(var(--toast-swipe-movement-y) - (var(--toast-index) * 12px) - ((1 - var(--quirk-toast-scale)) * var(--quirk-toast-height)))) scale(var(--quirk-toast-scale))',
      ':is([data-expanded]):not([data-starting-style], [data-ending-style])':
        'translateX(var(--toast-swipe-movement-x)) translateY(calc(var(--toast-offset-y) * -1 - var(--toast-index) * 12px + var(--toast-swipe-movement-y)))',
      ':is([data-starting-style]:not([data-ending-style]), [data-ending-style]:not([data-swipe-direction]))': 'translateY(150%)',
      ':is([data-ending-style][data-swipe-direction="down"])': 'translateY(calc(var(--toast-swipe-movement-y) + 150%))',
      ':is([data-ending-style][data-swipe-direction="right"])': 'translateX(calc(var(--toast-swipe-movement-x) + 150%))',
      ':is([data-ending-style][data-swipe-direction="left"])': 'translateX(calc(var(--toast-swipe-movement-x) - 150%))',
    },
    // Bridges the gap between toasts so the stack stays expanded under the pointer.
    '::after': { content: '""', position: 'absolute', insetInline: 0, top: '100%', height: 13 },
  },
  content: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: space['--quirk-space-2'],
    height: '100%',
    boxSizing: 'border-box',
    overflow: 'hidden',
    paddingBlock: space['--quirk-space-3'],
    paddingInlineStart: space['--quirk-space-4'],
    paddingInlineEnd: 36,
    transitionProperty: 'opacity',
    transitionDuration: '250ms',
    opacity: { default: 1, ':is([data-behind]:not([data-expanded]))': 0 },
  },
  icon: { display: 'inline-flex', flexShrink: 0, marginBlockStart: 4 },
  text: { display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 },
  title: { margin: 0, fontSize: type['--quirk-text-lg'], fontWeight: 600 },
  description: { margin: 0, color: colors['--quirk-text-subtle'] },
  action: { marginBlockStart: space['--quirk-space-2'] },
  close: { position: 'absolute', top: 8, insetInlineEnd: 8, width: 20, height: 20 },
});

const variants = stylex.create({
  default: { backgroundImage: 'none' },
  info: { backgroundImage: `linear-gradient(${colors['--quirk-info-tint']}, ${colors['--quirk-info-tint']})` },
  success: { backgroundImage: `linear-gradient(${colors['--quirk-success-tint']}, ${colors['--quirk-success-tint']})` },
  warning: { backgroundImage: `linear-gradient(${colors['--quirk-warning-tint']}, ${colors['--quirk-warning-tint']})` },
  error: { backgroundImage: `linear-gradient(${colors['--quirk-danger-tint']}, ${colors['--quirk-danger-tint']})` },
});

const accents = stylex.create({
  default: { color: colors['--quirk-text'] },
  info: { color: colors['--quirk-text-info'] },
  success: { color: colors['--quirk-text-success'] },
  warning: { color: colors['--quirk-text-warning'] },
  error: { color: colors['--quirk-text-danger'] },
});

const icons = { default: null, info: <InfoIcon />, success: <SuccessIcon />, warning: <WarningIcon />, error: <WarningIcon /> };

export type ToastVariant = keyof typeof variants;

type BaseManager = ReturnType<typeof BaseToast.createToastManager>;
type BaseOptions = Parameters<BaseManager['add']>[0];

export interface ToastOptions extends Omit<BaseOptions, 'type' | 'data' | 'positionerProps'> {
  type?: ToastVariant;
}

export interface ToastManager {
  /** Shows a toast and returns its id. */
  add: (options: ToastOptions) => string;
  update: (id: string, options: Partial<Omit<ToastOptions, 'id'>>) => void;
  /** Closes one toast, or every toast when called without an id. */
  close: (id?: string) => void;
  /** Shows one toast that follows the promise from loading to success or error. A string becomes the title. */
  promise: <Value>(
    promise: Promise<Value>,
    options: {
      loading: string | ToastOptions;
      success: string | ToastOptions | ((value: Value) => string | ToastOptions);
      error: string | ToastOptions | ((error: unknown) => string | ToastOptions);
    },
  ) => Promise<Value>;
}

type Message = string | ToastOptions;

// Base UI merges each state into the one before it, so every field that a state leaves out has to be cleared.
const toState = (message: Message): ToastOptions => ({ title: undefined, description: undefined, actionProps: undefined, timeout: undefined, ...(typeof message === 'string' ? { title: message } : message) });

const toResult =
  <Result,>(message: Message | ((result: Result) => Message)) =>
  (result: Result) =>
    toState(typeof message === 'function' ? message(result) : message);

function withPromiseStates<Manager extends Pick<BaseManager, 'promise'>>(manager: Manager) {
  const promise: ToastManager['promise'] = (value, { loading, success, error }) => manager.promise(value, { loading: toState(loading), success: toResult(success), error: toResult(error) });
  return { ...manager, promise };
}

/** Shows toasts from a component inside `ToastProvider`. */
export function useToast(): ToastManager {
  const manager = BaseToast.useToastManager();
  return useMemo(() => withPromiseStates(manager), [manager]);
}

/** Manager for code outside React. Pass it to `ToastProvider` as `toastManager`. */
export function createToastManager(): ToastManager & Pick<BaseManager, ' subscribe'> {
  return withPromiseStates(BaseToast.createToastManager());
}

export interface ToastProviderProps {
  children: ReactNode;
  toastManager?: ReturnType<typeof createToastManager>;
  /** Milliseconds before a toast closes. `0` keeps toasts open. */
  timeout?: number;
  /** Most toasts visible at once. */
  limit?: number;
  closeLabel?: string;
}

/** Place once near the root of the app. */
export function ToastProvider({ children, toastManager, timeout, limit, closeLabel = 'Close' }: ToastProviderProps) {
  return (
    <BaseToast.Provider toastManager={toastManager as BaseManager | undefined} timeout={timeout} limit={limit}>
      {children}
      <BaseToast.Portal container={usePortalContainer()}>
        <BaseToast.Viewport {...stylex.props(styles.viewport)}>
          <ToastList closeLabel={closeLabel} />
        </BaseToast.Viewport>
      </BaseToast.Portal>
    </BaseToast.Provider>
  );
}

function ToastList({ closeLabel }: { closeLabel: string }) {
  const { toasts } = BaseToast.useToastManager();
  const sideways = useDirection() === 'rtl' ? 'left' : 'right';
  return toasts.map((toast) => {
    const variant = toast.type !== undefined && Object.hasOwn(variants, toast.type) ? (toast.type as ToastVariant) : 'default';
    const icon = toast.type === 'loading' ? <Loader size={16} aria-hidden /> : icons[variant];
    return (
      <BaseToast.Root key={toast.id} toast={toast} swipeDirection={['down', sideways]} {...stylex.props(styles.root, variants[variant])}>
        <BaseToast.Content {...stylex.props(styles.content)}>
          {icon && <span {...stylex.props(styles.icon, accents[variant])}>{icon}</span>}
          <div {...stylex.props(styles.text)}>
            <BaseToast.Title {...stylex.props(styles.title, accents[variant])} />
            <BaseToast.Description {...stylex.props(styles.description)} />
            {toast.actionProps && <BaseToast.Action render={<Button size="sm" sx={styles.action} />} />}
          </div>
          <BaseToast.Close aria-label={closeLabel} render={<Button variant="ghost" size="xs" shape="square" aria-label={closeLabel} icon={<CloseIcon size={12} />} sx={styles.close} />} />
        </BaseToast.Content>
      </BaseToast.Root>
    );
  });
}
