'use client';

import { Tooltip as BaseTooltip } from '@base-ui/react/tooltip';
import * as stylex from '@stylexjs/stylex';
import type { ReactElement, ReactNode } from 'react';
import { PopupArrowIcon } from './icons.js';
import { usePortalContainer } from './portal-container.js';
import { popupStyles } from './shared-styles.js';
import { styleProps, type StyleProps } from './style-props.js';
import { colors, radius, type } from './tokens.stylex.js';

const styles = stylex.create({
  popup: { maxWidth: 'min(var(--available-width), 320px)', paddingBlock: 6, paddingInline: 10, borderRadius: radius['--quirk-radius-md'], fontSize: type['--quirk-text-sm'] },
});

export type TooltipProviderProps = BaseTooltip.Provider.Props;

/** Optional. Makes neighbouring tooltips open at once after the first one. */
export function TooltipProvider(props: TooltipProviderProps) {
  return <BaseTooltip.Provider {...props} />;
}

export interface TooltipProps extends Omit<BaseTooltip.Root.Props, 'children' | 'handle' | 'triggerId' | 'defaultTriggerId'>, StyleProps, Pick<BaseTooltip.Positioner.Props, 'side' | 'align' | 'sideOffset'> {
  /** Short hint. Assistive technology does not read it, so name the trigger as well. */
  content: ReactNode;
  /** The focusable element that shows the tooltip. */
  children: ReactElement;
  /** Milliseconds before opening. */
  delay?: number;
}

export function Tooltip({ content, children, delay, side = 'top', align, sideOffset = 10, sx, className, style, ...props }: TooltipProps) {
  return (
    <BaseTooltip.Root {...props}>
      <BaseTooltip.Trigger delay={delay} render={children} />
      <BaseTooltip.Portal container={usePortalContainer()}>
        <BaseTooltip.Positioner side={side} align={align} sideOffset={sideOffset} {...stylex.props(popupStyles.positioner)}>
          <BaseTooltip.Popup {...styleProps([popupStyles.surface, popupStyles.motion, styles.popup, sx], className, style)}>
            <BaseTooltip.Arrow {...stylex.props(popupStyles.arrow)}>
              <PopupArrowIcon fill={colors['--quirk-base']} stroke={colors['--quirk-line']} />
            </BaseTooltip.Arrow>
            {content}
          </BaseTooltip.Popup>
        </BaseTooltip.Positioner>
      </BaseTooltip.Portal>
    </BaseTooltip.Root>
  );
}
