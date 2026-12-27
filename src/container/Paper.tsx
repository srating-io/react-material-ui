'use client';

import { useTheme } from '../contexts/themeContext.tsx';
import { Color, Style, ThemeType } from '@esmalley/ts-utils';
import React, { AnimationEventHandler, RefObject } from 'react';
import { Typography } from '../text/Typography.tsx';
import { getStateStyle } from '../_stateStyle.ts';

// a dark surface gets lighter as it rises, a light one stays white and only its shadow grows
const getSurfaceColor = (theme: ThemeType, elevation: number): string => {
  const { color } = theme;

  if (theme.mode === 'light') {
    return color.surfaceContainerLowest;
  }
  if (elevation <= 0) {
    return color.surface;
  }
  if (elevation < 3) {
    return color.surfaceContainerLow;
  }
  if (elevation < 6) {
    return color.surfaceContainer;
  }
  return elevation < 12 ? color.surfaceContainerHigh : color.surfaceContainerHighest;
};


/**
 * Paper component, use to decorate things on a surface.
 * Alter the surface elevation and shadows with `elevation`
 * Can add click events, hover animation etc.
 */
export const Paper = (
  {
    title = '',
    titleIcon = null,
    elevation = 1,
    style = {},
    children,
    ref,
    transparency = 0,
    hover = false,
    onClick,
    onKeyDown,
    tabIndex,
    buttons = [],
    onAnimationEnd,
  }:
  {
    title?: string;
    titleIcon?: React.JSX.Element | null;
    elevation?: number;
    style?: React.CSSProperties & {
      '&:hover'?: React.CSSProperties
    } | Record<string, unknown>;
    children: React.ReactNode;
    transparency?: number;
    ref?: RefObject<HTMLDivElement | null>;
    hover?: boolean;
    onClick?: (e: React.SyntheticEvent) => void;
    onKeyDown?: (e: React.KeyboardEvent<HTMLDivElement>) => void; // Type definition
    tabIndex?: number;
    buttons?: React.JSX.Element[];
    onAnimationEnd?: AnimationEventHandler<HTMLDivElement>;
  },
) => {
  const theme = useTheme();

  let backgroundColor = getSurfaceColor(theme, elevation);

  if (transparency) {
    const rgb = Color.hexToRgb(backgroundColor);
    backgroundColor = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${transparency})`;
  }

  const cStyle: React.CSSProperties & {
    '&:hover'?: React.CSSProperties
  } = {
    position: 'relative',
    borderRadius: Style.getShape().medium,
    boxShadow: Style.getShadow(elevation),
    backgroundColor,
    color: theme.text.primary,
    ...style,
  };

  if (hover) {
    Object.assign(cStyle, getStateStyle(theme));
  }

  const handleClick = (e: React.SyntheticEvent) => {
    if (onClick) {
      onClick(e);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (onKeyDown) {
      onKeyDown(e);
    }
  };

  const hasTitle = Boolean(title || titleIcon);

  // with a title the surface fills the wrapper, so it still stretches to a grid row like an untitled one
  const surfaceStyle = hasTitle ? { flexGrow: 1, ...cStyle } : cStyle;

  // the top offset assumes all the buttons will be 40px in height
  const surface = (
    <div
      className={Style.getStyleClassName(surfaceStyle)}
      ref={ref}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      tabIndex={tabIndex}
      onAnimationEnd={onAnimationEnd}
    >
      <div style = {{ position: 'absolute', right: 0, top: -20, marginRight: 20 }}>
        {buttons.map((button, index) => {
          return (
            <div key = {index} style = {{ margin: '0px 5px', display: 'inline-flex' }}>
              {button}
            </div>
          );
        })}
      </div>
      {children}
    </div>
  );

  if (!hasTitle) {
    return surface;
  }

  // one element, so a grid or flex parent (eg Columns) treats title + surface as a single item
  return (
    <div style = {{ display: 'flex', flexDirection: 'column' }}>
      <div style = {{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
        {titleIcon ? <span style = {{ display: 'flex', marginRight: 8 }}>{titleIcon}</span> : ''}
        {title ? <Typography type = 'h6'>{title}</Typography> : ''}
      </div>
      {surface}
    </div>
  );
};

