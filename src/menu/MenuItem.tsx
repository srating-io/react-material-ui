'use client';

import { useTheme } from '../contexts/themeContext.tsx';
import { Objector, Style } from '@esmalley/ts-utils';
import { getStateLayer } from '../_stateStyle.ts';

export const MenuItem = (
  {
    disabled = false,
    active = false,
    onClick,
    style = {},
    id,
    role,
    selected,
    children,
  }:
  {
    disabled?: boolean,
    active?: boolean,
    onClick?: () => void,
    style?: React.CSSProperties;
    id?: string;
    role?: string;
    /** the chosen row, as opposed to `active`, the highlighted one */
    selected?: boolean;
    children: React.ReactNode;
  },
) => {
  const theme = useTheme();
  const { hover, focus, disabled: disabledOpacity } = Style.getStateOpacity();
  const liStyle: React.CSSProperties = {
    backgroundColor: selected ? theme.color.secondaryContainer : 'transparent',
    border: 0,
    outline: 0,
    margin: 0,
    borderRadius: 0,
    padding: '0px 12px',
    cursor: disabled ? 'default' : 'pointer',
    color: selected ? theme.color.onSecondaryContainer : 'inherit',
    display: 'flex',
    justifyContent: 'flex-start',
    alignItems: 'center',
    position: 'relative',
    minHeight: 48,
    whiteSpace: 'nowrap',
    textDecoration: 'none',
  };

  if (active) {
    liStyle.backgroundImage = getStateLayer(focus);
  }

  if (disabled) {
    liStyle.pointerEvents = 'none';
    liStyle.opacity = disabledOpacity;
  }

  Objector.extender(liStyle, style);

  const handleClick = () => {
    if (onClick) {
      onClick();
    }
  };

  const hoverCSS = Style.getStyleClassName({ '&:hover': { backgroundImage: getStateLayer(hover) } });

  return (
    <li
      id = {id}
      role = {role}
      aria-selected = {selected}
      aria-disabled = {disabled || undefined}
      className={`${Style.getStyleClassName(liStyle)} ${hoverCSS}`}
      tabIndex={-1}
      onClick={handleClick}
    >
      {children}
    </li>
  );
};

