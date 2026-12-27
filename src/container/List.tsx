'use client';

import { Style } from '@esmalley/ts-utils';

/**
 * Holds ListItems.
 */
export const List = (
  {
    ariaLabel,
    style = {},
    children,
  }:
  {
    ariaLabel?: string;
    style?: React.CSSProperties;
    children: React.ReactNode;
  },
) => {
  const listStyle: React.CSSProperties = {
    listStyle: 'none',
    margin: 0,
    padding: '8px 0px',
    ...style,
  };

  return (
    // safari drops the list role from a list without bullets
    <ul role = 'list' aria-label = {ariaLabel} className = {Style.getStyleClassName(listStyle)}>
      {children}
    </ul>
  );
};
