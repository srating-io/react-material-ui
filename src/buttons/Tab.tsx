'use client';

import { useTheme } from '../contexts/themeContext.tsx';
// import { Dimensions, useWindowDimensions } from '../hooks/useWindowDimensions.ts';
import { Color, Style } from '@esmalley/ts-utils';
import { RefObject } from 'react';
import { Badge } from '../display/Badge.tsx';
import { getStateStyle } from '../_stateStyle.ts';

export const Tab = (
  {
    title,
    value,
    selected,
    onClick,
    containerStyle = {},
    buttonStyle = {},
    disabled = false,
    badge = 0,
    role,
    tabIndex,
    ariaControls,
    ref = null,
  }:
  {
    title: string;
    value: string|number;
    selected: boolean;
    onClick: (e: React.SyntheticEvent, value: string | number) => void;
    containerStyle?: React.CSSProperties;
    buttonStyle?: React.CSSProperties;
    disabled?: boolean;
    /** a count after the title, 0 hides it */
    badge?: number;
    /** Tabs sets these three, a tab on its own is a plain button */
    role?: 'tab';
    tabIndex?: number;
    ariaControls?: string;
    ref?: RefObject<HTMLDivElement> | null;
  },
) => {
  const theme = useTheme();
  // const { width } = useWindowDimensions() as Dimensions;

  const cStyle: React.CSSProperties = {
    // width: '100%',
    // borderRadius: '3px',
    display: 'inline-flex',
    // justifyContent: 'space-between',
    ...containerStyle,
  };

  const backgroundColor = cStyle.backgroundColor || theme.background.main;
  const textColor = selected ? theme.color.primary : theme.color.onSurfaceVariant;

  const bStyle: React.CSSProperties = {
  //   width: '50%',
    // minWidth: width <= 425 ? 50 : 100,
    minWidth: 90,
    padding: '0px 16px',
    height: 48,
    fontSize: 14,
    fontWeight: 500,
    letterSpacing: '0.1px',
    backgroundColor: 'transparent',
    color: Color.getTextColor(textColor, backgroundColor),
    textAlign: 'center',
    display: 'flex',
    // fontWeight: 500,
    // fontStyle: 'italic',
    // textTransform: 'uppercase',
    // alignContent: 'center',
    justifyContent: 'center',
    alignItems: 'center',
    cursor: 'pointer',
    border: 'none',
    ...(disabled ? {} : getStateStyle(theme, true)),
    ...buttonStyle,
  };

  if (disabled) {
    bStyle.color = theme.text.disabled;
    bStyle.cursor = 'not-allowed';
  }

  const indicatorStyle: React.CSSProperties = {
    position: 'absolute',
    bottom: 0,
    left: 2,
    right: 2,
    height: 3,
    borderRadius: '3px 3px 0 0',
    // the title's color, which was already made to read on this background
    backgroundColor: bStyle.color,
  };

  const handleClick = (e: React.SyntheticEvent) => {
    // the wrapper takes the click, so disabling the button does not cover its padding
    if (!disabled) {
      onClick(e, value);
    }
  };

  return (
    <div ref = {ref} className = {Style.getStyleClassName(cStyle)} onClick = {handleClick}>
      <button
        type="button"
        className = {Style.getStyleClassName(bStyle)}
        disabled = {disabled}
        role = {role}
        tabIndex = {tabIndex}
        aria-selected = {role ? selected : undefined}
        aria-controls = {ariaControls}
      >
        {/* in the flow rather than on the corner, so it cannot cover the title or the next tab */}
        <Badge count = {badge} style = {{ position: 'static', transform: 'none', marginLeft: 6 }} containerStyle = {{ alignItems: 'center', alignSelf: 'stretch' }}>
          {title}
          {selected ? <span className = {Style.getStyleClassName(indicatorStyle)} /> : ''}
        </Badge>
      </button>
    </div>
  );
};
