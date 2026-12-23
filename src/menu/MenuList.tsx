'use client';

import { Style } from '@esmalley/ts-utils';


export const MenuList = (
  {
    style = {},
    id,
    role,
    ariaLabel,
    children,
  }:
  {
    style?: React.CSSProperties;
    id?: string;
    role?: string;
    ariaLabel?: string;
    children: React.ReactNode;
  },
) => {
  // const theme = useTheme();
  const ulStyle: React.CSSProperties = {
    listStyle: 'none',
    margin: 0,
    padding: '8px 0px',
    position: 'relative',
    ...style,
  };


  return (
    <ul id = {id} role = {role} aria-label = {ariaLabel} className={`${Style.getStyleClassName(ulStyle)}`} tabIndex={-1}>
      {children}
    </ul>
  );
};

