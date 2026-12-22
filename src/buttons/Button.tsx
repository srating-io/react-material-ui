/* eslint-disable prefer-destructuring */

'use client';

import { useTheme } from '../contexts/themeContext.tsx';
// import { Dimensions, useWindowDimensions } from '../hooks/useWindowDimensions.ts';
import { Color, Style } from '@esmalley/ts-utils';
import { KeyboardArrowDown as KeyboardArrowDownIcon } from '@esmalley/react-material-icons/KeyboardArrowDown';
import { RefObject } from 'react';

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

  let regularButtonStyle: object = {
    backgroundColor: theme.green[600],
    color: '#fff',
    borderRadius: 6,
  };


  if (ink || outline) {
    const textColor = buttonStyle.color || theme.blue[400];
    let hoverColor = (
      theme.mode === 'dark' ? theme.blue[300] : theme.blue[700]
    );

    if (buttonStyle.color) {
      hoverColor = (
        theme.mode === 'dark' ? Color.lighten(buttonStyle.color) : Color.darken(buttonStyle.color)
      );
    }

    regularButtonStyle = {
      backgroundColor: 'transparent',
      color: Color.getTextColor(textColor, backgroundColor),
      '&:hover': {
        color: hoverColor,
      },
    };

    if (outline) {
      regularButtonStyle = {
        ...regularButtonStyle,
        // currentColor keeps the border on the text color through hover and disabled
        border: '1px solid currentColor',
        borderRadius: 6,
      };
    }
  }

  const bStyle: React.CSSProperties & {
    '&:hover'?: React.CSSProperties
  } = {
    fontWeight: 500,
    fontSize: 14,
    minWidth: type === 'select' ? 40 : 100,
    height: 40,
    textAlign: 'center',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    cursor: 'pointer',
    border: 'none',
    ...regularButtonStyle,
    ...buttonStyle,
  };

  if (bStyle.backgroundColor !== 'transparent') {
    bStyle['&:hover'] = {
      backgroundColor: theme.mode === 'dark' ? Color.lighten(bStyle.backgroundColor as string) : Color.darken(bStyle.backgroundColor as string),
    };
  }

  if (disabled) {
    if (ink || outline) {
      // Disabled ink or outline button
      bStyle.color = theme.grey[500];
      // bStyle.cursor = 'default';
      delete bStyle['&:hover']; // Remove hover effect
    } else {
      // Disabled regular button (fill/solid)
      bStyle.backgroundColor = theme.grey[300]; // Light background for disabled
      bStyle.color = theme.grey[500]; // Grey text for disabled
      // bStyle.cursor = 'default';
      delete bStyle['&:hover']; // Remove hover effect
    }
  }

  let endIconInternal = endIcon;
  if (type === 'select' && !endIcon) {
    endIconInternal = <KeyboardArrowDownIcon style = {{ fontSize: 20, marginLeft: 5 }} />;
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

