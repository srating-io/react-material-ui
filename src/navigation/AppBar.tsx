'use client';

import { useTheme } from '../contexts/themeContext.tsx';
import { Style } from '@esmalley/ts-utils';
import { Typography } from '../text/Typography.tsx';
import React, { RefObject, useEffect, useState } from 'react';

/**
 * The bar across the top of a page. It has no shadow, it takes a fill once the page scrolls under it.
 */
export const AppBar = (
  {
    title,
    subtitle,
    leading,
    actions,
    size = 'small',
    centered = false,
    position = 'sticky',
    scrollRef,
    style = {},
    children,
  }:
  {
    title?: string;
    subtitle?: string;
    /** before the title, usually a menu or back IconButton */
    leading?: React.ReactNode;
    /** at the end of the bar, usually one to three IconButtons */
    actions?: React.ReactNode;
    /** medium and large put a bigger title on a row of its own */
    size?: 'small' | 'medium' | 'large';
    centered?: boolean;
    position?: 'static' | 'sticky' | 'fixed';
    /** what scrolls under the bar, when it is not the page itself */
    scrollRef?: RefObject<HTMLElement | null>;
    style?: React.CSSProperties;
    /** takes the place of the title in the top row, like a Search */
    children?: React.ReactNode;
  },
) => {
  const theme = useTheme();
  const { color } = theme;
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const node = scrollRef?.current;
    const target = node || window;
    const handleScroll = () => setIsScrolled((node ? node.scrollTop : window.scrollY) > 0);

    handleScroll();
    target.addEventListener('scroll', handleScroll, { passive: true });
    return () => target.removeEventListener('scroll', handleScroll);
  }, [scrollRef]);

  const barStyle: React.CSSProperties = {
    position,
    top: position === 'static' ? undefined : 0,
    left: position === 'fixed' ? 0 : undefined,
    right: position === 'fixed' ? 0 : undefined,
    zIndex: position === 'static' ? undefined : Style.getZIndex().appBar,
    boxSizing: 'border-box',
    backgroundColor: isScrolled ? color.surfaceContainerHighest : theme.background.main,
    color: color.onSurface,
    transition: `background-color ${Style.getMotion().defaultEffects}`,
    ...style,
  };

  const rowStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: 4,
    minHeight: 64,
    padding: '0px 4px',
  };

  // equal sides are what keep the title in the middle of the bar and not of the space left over
  const sideStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    flex: centered ? '1 1 0' : '0 0 auto',
    color: color.onSurfaceVariant,
  };

  const isSmall = size === 'small';
  const align = centered ? 'center' : 'left';
  const ellipsis = { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' };

  let titleType: 'titleLarge' | 'headlineMedium' | 'displaySmall' = 'titleLarge';
  if (size === 'medium') {
    titleType = 'headlineMedium';
  } else if (size === 'large') {
    titleType = 'displaySmall';
  }

  const text = (
    <>
      {title ? <Typography type = {titleType} style = {{ color: 'inherit', textAlign: align, ...(isSmall ? ellipsis : {}) }}>{title}</Typography> : ''}
      {subtitle ? <Typography type = {isSmall ? 'bodySmall' : 'bodyMedium'} style = {{ color: color.onSurfaceVariant, textAlign: align, ...ellipsis }}>{subtitle}</Typography> : ''}
    </>
  );

  return (
    <header className = {Style.getStyleClassName(barStyle)}>
      <div style = {rowStyle}>
        <div style = {sideStyle}>{leading}</div>
        <div style = {{ flex: centered && !children ? '0 1 auto' : '1 1 0', minWidth: 0, padding: '0px 12px' }}>
          {children || (isSmall ? text : '')}
        </div>
        <div style = {{ ...sideStyle, justifyContent: 'flex-end' }}>{actions}</div>
      </div>
      {isSmall ? '' : <div style = {{ padding: '0px 16px 12px 16px' }}>{text}</div>}
    </header>
  );
};
