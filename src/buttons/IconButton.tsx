

/* eslint-disable prefer-destructuring */

'use client';

import { useTheme } from '../contexts/themeContext.tsx';
// import { Dimensions, useWindowDimensions } from '../hooks/useWindowDimensions.ts';
import { Objector, Style } from '@esmalley/ts-utils';
import { HTMLAttributes, RefObject } from 'react';
import { Badge } from '../display/Badge.tsx';
import { getDisabledColor, getDisabledFill, getStateStyle } from '../_stateStyle.ts';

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
    // a caller's own size wins, for a row that has no room for 40
    minWidth: containerStyle.width === undefined ? 40 : undefined,
    minHeight: containerStyle.height === undefined ? 40 : undefined,
    borderRadius: Style.getShape().full,
    backgroundColor: 'transparent',
    transition: `background-color ${Style.getMotion().fastEffects}`,
  };

  if (disabled) {
    cStyle.pointerEvents = 'none';
  }

  if (type === 'circle') {
    cStyle.justifyContent = 'center';
    cStyle.backgroundColor = disabled ? getDisabledFill(theme) : theme.color.secondaryContainer;
    cStyle.height = 40;
    cStyle.width = 40;
    cStyle.textAlign = 'center';
  }

  Objector.extender(cStyle, containerStyle);

  const bStyle: React.CSSProperties = {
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
    borderRadius: Style.getShape().full,
    // fills the container, so the state layer covers all of it
    flex: 1,
    alignSelf: 'stretch',
    padding: 0,
    backgroundColor: 'transparent',
    color: type === 'circle' ? theme.color.onSecondaryContainer : theme.color.onSurfaceVariant,
    ...getStateStyle(theme),
  };

  Objector.extender(bStyle, style);

  if (disabled) {
    bStyle.color = getDisabledColor(theme);
    delete cStyle['&:hover'];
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
