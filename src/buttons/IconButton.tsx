

/* eslint-disable prefer-destructuring */

'use client';

import { useTheme } from '../contexts/themeContext.tsx';
// import { Dimensions, useWindowDimensions } from '../hooks/useWindowDimensions.ts';
import { Color, Objector, Style } from '@esmalley/ts-utils';
import { HTMLAttributes, RefObject } from 'react';
import { Badge } from '../display/Badge.tsx';

export interface IconButtonProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onClick'> {
  icon: React.JSX.Element;
  value: string|number;
  onClick: (e: React.SyntheticEvent, value: string | number) => void;
  type?: 'standard' | 'circle';
  htmlType?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  autoFocus?: boolean;
  containerStyle?: React.CSSProperties & {
    '&:hover'?: React.CSSProperties
  };
  style?: React.CSSProperties;
  badge?: number;
  ref?: RefObject<HTMLDivElement> | null;
}

export const IconButton: React.FC<IconButtonProps> = ({
  icon,
  value,
  onClick,
  type = 'standard',
  htmlType = 'button',
  disabled = false,
  autoFocus = false,
  containerStyle = {},
  style = {},
  badge = 0,
  ref = null,
  // these name the control, so they belong on the button and not on the div around it
  'aria-label': ariaLabel,
  'aria-describedby': ariaDescribedBy,
  ...props
}) => {
  const theme = useTheme();
  // const { width } = useWindowDimensions() as Dimensions;

  const cStyle: React.CSSProperties & {
    '&:hover'?: React.CSSProperties
  } = {
    position: 'relative',
    display: 'inline-flex',
    cursor: disabled ? 'initial' : 'pointer',
    alignItems: 'center',
    borderRadius: 8,
    backgroundColor: 'transparent',
    transition: 'background-color 150ms cubic-bezier(0.4, 0, 0.2, 1) 0ms',
    '&:hover': {
      backgroundColor: theme.action.hover,
    },
  };

  if (disabled) {
    cStyle.pointerEvents = 'none';
  }

  const circleBackgroundColor = theme.mode === 'dark' ? theme.grey[700] : theme.grey[500];

  if (type === 'circle') {
    cStyle.justifyContent = 'center';
    cStyle.backgroundColor = circleBackgroundColor;
    cStyle.borderRadius = '50%';
    cStyle.height = 40;
    cStyle.width = 40;
    cStyle.textAlign = 'center';
    cStyle.transition = 'background-color 150ms cubic-bezier(0.4, 0, 0.2, 1) 0ms';
    cStyle['&:hover'] = {
      backgroundColor: theme.grey[600],
    };
  }

  Objector.extender(cStyle, containerStyle);

  const bStyle: React.CSSProperties & {
    '&:hover'?: React.CSSProperties
  } = {
    fontWeight: 500,
    fontSize: 14,
    minHeight: 24,
    minWidth: 24,
    textAlign: 'center',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    cursor: 'pointer',
    border: 'none',
    backgroundColor: 'transparent',
    color: theme.info.main,
  };

  if (type === 'circle') {
    bStyle.color = theme.mode === 'dark' ? theme.info.light : theme.info.dark;
  }

  Objector.extender(bStyle, style);

  if (bStyle.backgroundColor !== 'transparent') {
    bStyle['&:hover'] = {
      backgroundColor: theme.mode === 'dark' ? Color.lighten(bStyle.backgroundColor as string) : Color.darken(bStyle.backgroundColor as string),
    };
  }

  if (disabled) {
    // Disabled regular button (fill/solid)
    // bStyle.backgroundColor = theme.grey[300]; // Light background for disabled
    bStyle.color = theme.grey[500]; // Grey text for disabled
    // bStyle.cursor = 'default';
    delete bStyle['&:hover']; // Remove hover effect
    delete cStyle['&:hover']; // Remove hover effect
  }

  return (
    <div
      ref = {ref}
      {...props}
      className = {Style.getStyleClassName(cStyle)}
      onClick={(e) => { onClick(e, value); }}
    >
      {/* the wrapper fills the container, so the badge sits in the corner of a circle and not of the icon */}
      <Badge
        count = {badge}
        position = 'bottom-right'
        style = {{ transform: 'none' }}
        containerStyle = {{ flex: 1, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' }}
      >
        <button type={htmlType} aria-label = {ariaLabel} aria-describedby = {ariaDescribedBy} className = {Style.getStyleClassName(bStyle)} autoFocus = {autoFocus} disabled = {disabled}>
          {icon}
        </button>
      </Badge>
    </div>
  );
};
