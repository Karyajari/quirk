'use client';

import { Popover as BasePopover } from '@base-ui/react/popover';
import * as stylex from '@stylexjs/stylex';
import type { ReactNode } from 'react';
import { PopupArrowIcon } from './icons.js';
import { usePortalContainer } from './portal-container.js';
import { popupStyles } from './shared-styles.js';
import { styleProps, type Styled } from './style-props.js';
import { colors, space } from './tokens.stylex.js';

const styles = stylex.create({
  popup: { maxWidth: 'min(var(--available-width), 384px)', paddingBlock: space['--quirk-space-3'], paddingInline: space['--quirk-space-4'] },
  title: { margin: 0, fontSize: 'inherit', lineHeight: '24px', fontWeight: 500 },
  description: { margin: 0, lineHeight: '24px', color: colors['--quirk-text-subtle'] },
});

export type PopoverProps<Payload = unknown> = BasePopover.Root.Props<Payload>;

export function Popover<Payload>(props: PopoverProps<Payload>) {
  return <BasePopover.Root {...props} />;
}

export type PopoverTriggerProps = BasePopover.Trigger.Props;

/** Opens the popover. Style it with `render={<Button />}`. */
export function PopoverTrigger(props: PopoverTriggerProps) {
  return <BasePopover.Trigger {...props} />;
}

export type PopoverCloseProps = BasePopover.Close.Props;

export function PopoverClose(props: PopoverCloseProps) {
  return <BasePopover.Close {...props} />;
}

export type PopoverContentProps = Styled<Omit<BasePopover.Popup.Props, 'title'>> &
  Pick<BasePopover.Positioner.Props, 'side' | 'align' | 'sideOffset' | 'anchor'> & {
    /** Names the popover. Without one, pass `aria-label`. */
    title?: ReactNode;
    description?: ReactNode;
    arrow?: boolean;
  };

export function PopoverContent({ title, description, arrow = true, side, align, sideOffset = 10, anchor, children, sx, className, style, ...props }: PopoverContentProps) {
  return (
    <BasePopover.Portal container={usePortalContainer()}>
      <BasePopover.Positioner side={side} align={align} sideOffset={sideOffset} anchor={anchor} {...stylex.props(popupStyles.positioner)}>
        <BasePopover.Popup {...props} {...styleProps([popupStyles.surface, popupStyles.motion, styles.popup, sx], className, style)}>
          {arrow && (
            <BasePopover.Arrow {...stylex.props(popupStyles.arrow)}>
              <PopupArrowIcon fill={colors['--quirk-base']} stroke={colors['--quirk-line']} />
            </BasePopover.Arrow>
          )}
          {title != null && <BasePopover.Title {...stylex.props(styles.title)}>{title}</BasePopover.Title>}
          {description != null && <BasePopover.Description {...stylex.props(styles.description)}>{description}</BasePopover.Description>}
          {children}
        </BasePopover.Popup>
      </BasePopover.Positioner>
    </BasePopover.Portal>
  );
}
