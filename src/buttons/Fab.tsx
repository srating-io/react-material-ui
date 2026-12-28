'use client';

import { useTheme } from '../contexts/themeContext.tsx';
import { Style } from '@esmalley/ts-utils';
import { ButtonHTMLAttributes, RefObject } from 'react';
import { getDisabledColor, getDisabledFill, getStateStyle } from '../_stateStyle.ts';

const SIZES = {
  standard: { box: 56, icon: 24, padding: 16, gap: 8, fontSize: 16 },
  medium: { box: 80, icon: 28, padding: 26, gap: 12, fontSize: 22 },
  large: { box: 96, icon: 36, padding: 28, gap: 16, fontSize: 24 },
};

export interface FabProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onClick' | 'value' | 'type'> {
  icon: React.JSX.Element;
  value: string | number;
  onClick: (e: React.SyntheticEvent, value: string | number) => void;
  /** text beside the icon. Without one, name the button with aria-label */
  title?: string;
  size?: 'standard' | 'medium' | 'large';
  type?: 'primary' | 'secondary' | 'tertiary';
  htmlType?: 'button' | 'submit' | 'reset';
  style?: React.CSSProperties;
  ref?: RefObject<HTMLButtonElement | null>;
}

/**
 * The one main action of a screen, floating over it. The caller places it, through style.
 */
export const Fab: React.FC<FabProps> = ({
  icon,
  value,
  onClick,
  title,
  size = 'standard',
  type = 'primary',
  htmlType = 'button',
  disabled = false,
  style = {},
  ref,
  ...props
}) => {
  const theme = useTheme();
  const shape = Style.getShape();
  const { box, icon: iconSize, padding, gap, fontSize } = SIZES[size];

  const fills = {
    primary: [theme.color.primaryContainer, theme.color.onPrimaryContainer],
    secondary: [theme.color.secondaryContainer, theme.color.onSecondaryContainer],
    tertiary: [theme.color.tertiaryContainer, theme.color.onTertiaryContainer],
  };
  const radii = { standard: shape.large, medium: shape.largeIncreased, large: shape.extraLarge };
  const states = getStateStyle(theme);

  const fabStyle = {
    boxSizing: 'border-box',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap,
    height: box,
    minWidth: box,
    padding: title ? `0px ${padding}px` : 0,
    border: 'none',
    borderRadius: radii[size],
    backgroundColor: disabled ? getDisabledFill(theme) : fills[type][0],
    color: disabled ? getDisabledColor(theme) : fills[type][1],
    boxShadow: disabled ? 'none' : Style.getShadow(6),
    fontFamily: 'inherit',
    fontSize,
    fontWeight: size === 'standard' ? 500 : 400,
    whiteSpace: 'nowrap',
    cursor: disabled ? 'default' : 'pointer',
    zIndex: Style.getZIndex().fab,
    transition: `box-shadow ${Style.getMotion().defaultEffects}`,
    ...(disabled ? {} : {
      ...states,
      '&:hover': { ...states['&:hover'], boxShadow: Style.getShadow(8) },
    }),
    ...style,
  };

  return (
    <button {...props} ref = {ref} type = {htmlType} disabled = {disabled} className = {Style.getStyleClassName(fabStyle)} onClick = {(e) => onClick(e, value)}>
      <span style = {{ display: 'flex', fontSize: iconSize }}>{icon}</span>
      {title}
    </button>
  );
};
