'use client';

import { BadgeMark } from './_BadgeMark.tsx';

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
    style?: React.CSSProperties;
    children: React.ReactNode;
  },
) => {
  const [vertical, horizontal] = position.split('-');

  const markStyle: React.CSSProperties = {
    position: 'absolute',
    [vertical]: 0,
    [horizontal]: 0,
    // centers it on the corner, and grows with the count
    transform: `translate(${horizontal === 'right' ? '50%' : '-50%'}, ${vertical === 'top' ? '-50%' : '50%'})`,
    // a click on the badge should reach what is under it
    pointerEvents: 'none',
    ...style,
  };

  return (
    <span style = {{ position: 'relative', display: 'inline-flex' }}>
      {children}
      <BadgeMark count = {count} max = {max} dot = {dot} color = {color} ariaLabel = {ariaLabel} style = {markStyle} />
    </span>
  );
};
