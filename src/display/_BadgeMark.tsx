'use client';

import { useTheme } from '../contexts/themeContext.tsx';
import { Color, Style } from '@esmalley/ts-utils';

/**
 * The bubble itself, shared by Badge and IconButton. Renders nothing for a count of 0.
 */
export const BadgeMark = (
  {
    count = 0,
    max = 99,
    dot = false,
    color,
    ariaLabel,
    style = {},
  }:
  {
    count?: number;
    max?: number;
    dot?: boolean;
    color?: string;
    ariaLabel?: string;
    style?: React.CSSProperties;
  },
) => {
  const theme = useTheme();

  if (!dot && count <= 0) {
    return null;
  }

  const text = count > max ? `${max}+` : count;
  const backgroundColor = color || theme.red[800];

  const markStyle: React.CSSProperties = {
    boxSizing: 'border-box',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: dot ? 8 : 16,
    height: dot ? 8 : 16,
    padding: dot ? 0 : '0 2px',
    borderRadius: 8,
    backgroundColor,
    color: Color.getTextColor('#ffffff', backgroundColor),
    fontSize: 10,
    fontWeight: 'bold',
    lineHeight: 1,
    zIndex: 1,
    ...style,
  };

  return (
    <span className = {Style.getStyleClassName(markStyle)} role = {ariaLabel ? 'img' : undefined} aria-label = {ariaLabel}>
      {dot ? '' : text}
    </span>
  );
};
