/* eslint-disable prefer-destructuring */

'use client';

import { useTheme } from '../contexts/themeContext.tsx';
// import { Dimensions, useWindowDimensions } from '../hooks/useWindowDimensions.ts';
import { Color, Style } from '@esmalley/ts-utils';
import { KeyboardArrowDown as KeyboardArrowDownIcon } from '@esmalley/react-material-icons/KeyboardArrowDown';
import { RefObject } from 'react';
import { getDisabledColor, getDisabledFill, getStateStyle } from '../_stateStyle.ts';

export const Button = (
  {
    title,
    value,
    onClick,
    type = 'standard',
    htmlType = 'button',
    disabled = false,
    ink = false,
    outline = false,
    autoFocus = false,
    containerStyle = {},
    buttonStyle = {},
    ref = null,
    startIcon = null,
    endIcon = null,
  }:
  {
    title: string;
    value: string|number|null|undefined;
    onClick: (e: React.SyntheticEvent, value: string | number | null | undefined) => void;
    type?: 'standard' | 'select';
    htmlType?: 'button' | 'submit' | 'reset';
    disabled?: boolean;
    ink?: boolean;
    /** a bordered button with no fill, wins over `ink` when both are set */
    outline?: boolean;
    autoFocus?: boolean;
    containerStyle?: React.CSSProperties;
    buttonStyle?: React.CSSProperties;
    ref?: RefObject<HTMLDivElement> | null;
    startIcon?: React.JSX.Element | null;
    endIcon?: React.JSX.Element | null;
  },
) => {
  const theme = useTheme();
  // const { width } = useWindowDimensions() as Dimensions;

  const cStyle: React.CSSProperties = {
    display: 'inline-flex',
    // alignItems: 'center',
    // position: 'relative',
    // margin: 0,
    // cursor: 'pointer',
    // border: 'none',
    ...containerStyle,
  };


  const backgroundColor = cStyle.backgroundColor || theme.background.main;

  let regularButtonStyle: React.CSSProperties = {
    backgroundColor: theme.color.primary,
    color: theme.color.onPrimary,
  };

  // onPrimary only suits primary, any other fill gets white, darkened if it cannot be read
  if (/^#([\da-f]{3}|[\da-f]{6})$/i.test(buttonStyle.backgroundColor || '')) {
    regularButtonStyle.color = Color.getTextColor('#ffffff', buttonStyle.backgroundColor as string);
  }

  if (ink || outline) {
    regularButtonStyle = {
      backgroundColor: 'transparent',
      color: Color.getTextColor(outline ? theme.color.onSurfaceVariant : theme.color.primary, backgroundColor),
    };

    if (outline) {
      // a custom text color takes the border along
      regularButtonStyle.border = `1px solid ${buttonStyle.color ? 'currentColor' : theme.color.outlineVariant}`;
    }
  }

  const bStyle: React.CSSProperties = {
    fontWeight: 500,
    fontSize: 14,
    letterSpacing: '0.1px',
    minWidth: 48,
    height: 40,
    padding: '0px 16px',
    borderRadius: Style.getShape().full,
    gap: 8,
    textAlign: 'center',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    cursor: 'pointer',
    border: 'none',
    transition: `background-color ${Style.getMotion().fastEffects}`,
    ...regularButtonStyle,
    ...getStateStyle(theme),
    ...buttonStyle,
  };

  if (disabled) {
    bStyle.color = getDisabledColor(theme);
    bStyle.cursor = 'default';
    delete (bStyle as Record<string, unknown>)['&:hover'];
    delete (bStyle as Record<string, unknown>)['&:active'];
    if (!ink && !outline) {
      bStyle.backgroundColor = getDisabledFill(theme);
    }
  }

  let endIconInternal = endIcon;
  if (type === 'select' && !endIcon) {
    endIconInternal = <KeyboardArrowDownIcon style = {{ fontSize: 20 }} />;
  }

  return (
    <div ref = {ref} className = {Style.getStyleClassName(cStyle)} onClick={(e) => { onClick(e, value); }}>
      <button type={htmlType} className = {Style.getStyleClassName(bStyle)} autoFocus = {autoFocus} disabled = {disabled} tabIndex={0}>
        {startIcon || ''}
        {title}
        {endIconInternal || ''}
      </button>
    </div>
  );
};

