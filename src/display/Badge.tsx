'use client';

import { useTheme } from '../contexts/themeContext.tsx';
import { Color, Style } from '@esmalley/ts-utils';

export type BadgePosition = 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';

/**
 * A count or a dot on the corner of whatever it wraps.
 */
export const Badge = (
  {
    count = 0,
    max = 99,
    dot = false,
    color,
    position = 'top-right',
    ariaLabel,
    style = {},
    containerStyle = {},
    children,
  }:
  {
    /** 0 hides it */
    count?: number;
    /** anything over this shows as max+ */
    max?: number;
    /** a small dot in place of the count */
    dot?: boolean;
    color?: string;
    position?: BadgePosition;
    /** what a screen reader says for it, like '3 unread'. A dot says nothing without one */
    ariaLabel?: string;
    /** merged into the badge itself */
    style?: React.CSSProperties;
    /** merged into the wrapper around children */
    containerStyle?: React.CSSProperties;
    children: React.ReactNode;
  },
) => {
  const theme = useTheme();
  const [vertical, horizontal] = position.split('-');
  const backgroundColor = color || theme.color.error;
  const visible = dot || count > 0;
  const text = count > max ? `${max}+` : count;

  const markStyle: React.CSSProperties = {
    position: 'absolute',
    [vertical]: 0,
    [horizontal]: 0,
    // centers it on the corner, and grows with the count
    transform: `translate(${horizontal === 'right' ? '50%' : '-50%'}, ${vertical === 'top' ? '-50%' : '50%'})`,
    // a click on the badge should reach what is under it
    pointerEvents: 'none',
    boxSizing: 'border-box',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: dot ? 6 : 16,
    height: dot ? 6 : 16,
    padding: dot ? 0 : '0 2px',
    borderRadius: 8,
    backgroundColor,
    color: color ? Color.getTextColor('#ffffff', color) : theme.color.onError,
    fontSize: 10,
    fontWeight: 'bold',
    lineHeight: 1,
    zIndex: 1,
    ...style,
  };

  // the wrapper stays when the badge is hidden, so a count going 0 -> 1 does not remount children
  return (
    <span style = {{ position: 'relative', display: 'inline-flex', ...containerStyle }}>
      {children}
      {
        visible ?
          <span className = {Style.getStyleClassName(markStyle)} role = {ariaLabel ? 'img' : undefined} aria-label = {ariaLabel}>
            {dot ? '' : text}
          </span>
          : ''
      }
    </span>
  );
};
