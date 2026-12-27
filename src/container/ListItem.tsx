'use client';

import { useTheme } from '../contexts/themeContext.tsx';
import { Style } from '@esmalley/ts-utils';
import { Typography } from '../text/Typography.tsx';
import { getDisabledColor, getStateStyle } from '../_stateStyle.ts';

/**
 * One row of a List: something on the left, one to three lines of text, something on the right.
 */
export const ListItem = (
  {
    primary,
    secondary,
    overline,
    leading,
    trailing,
    actions,
    selected = false,
    disabled = false,
    onClick,
    style = {},
  }:
  {
    primary: React.ReactNode;
    secondary?: React.ReactNode;
    /** a small line above primary */
    overline?: React.ReactNode;
    /** an icon or an Avatar */
    leading?: React.ReactNode;
    /** text or an icon at the end, part of what onClick covers */
    trailing?: React.ReactNode;
    /** buttons at the end, which a click on the row leaves alone */
    actions?: React.ReactNode;
    selected?: boolean;
    disabled?: boolean;
    onClick?: (e: React.SyntheticEvent) => void;
    style?: React.CSSProperties;
  },
) => {
  const theme = useTheme();
  const { color } = theme;

  let textColor = color.onSurface;
  let secondaryColor = color.onSurfaceVariant;

  if (disabled) {
    textColor = getDisabledColor(theme);
    secondaryColor = textColor;
  } else if (selected) {
    textColor = color.onSecondaryContainer;
    secondaryColor = textColor;
  }

  const itemStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    minHeight: secondary || overline ? 72 : 56,
    color: textColor,
    backgroundColor: selected ? color.secondaryContainer : 'transparent',
    ...style,
  };

  const contentStyle: React.CSSProperties = {
    boxSizing: 'border-box',
    display: 'flex',
    alignItems: 'center',
    gap: 16,
    flex: '1 1 auto',
    alignSelf: 'stretch',
    minWidth: 0,
    padding: '8px 16px',
    border: 'none',
    borderRadius: 'inherit',
    backgroundColor: 'transparent',
    color: 'inherit',
    textAlign: 'left',
    fontFamily: 'inherit',
    ...(onClick && !disabled ? { cursor: 'pointer', ...getStateStyle(theme, true) } : {}),
  };

  const slotStyle: React.CSSProperties = { display: 'flex', alignItems: 'center', flexShrink: 0, color: secondaryColor };
  // the text sits in a button, which allows only phrasing elements, so all of it is spans
  const lineStyle: React.CSSProperties = { display: 'block', overflowWrap: 'anywhere' };

  const content = (
    <>
      {leading ? <span style = {{ ...slotStyle, fontSize: 24 }}>{leading}</span> : ''}
      <span style = {{ flex: '1 1 auto', minWidth: 0 }}>
        {overline ? <Typography type = 'labelMedium' style = {{ ...lineStyle, color: secondaryColor }}>{overline}</Typography> : ''}
        <Typography type = 'labelLarge' style = {{ ...lineStyle, color: 'inherit', fontSize: '1rem', lineHeight: '1.5rem', fontWeight: 400, letterSpacing: '0.5px' }}>{primary}</Typography>
        {secondary ? <Typography type = 'labelLarge' style = {{ ...lineStyle, color: secondaryColor, fontWeight: 400, letterSpacing: '0.25px' }}>{secondary}</Typography> : ''}
      </span>
      {trailing ? <span style = {{ ...slotStyle, fontSize: 12 }}>{trailing}</span> : ''}
    </>
  );

  return (
    <li className = {Style.getStyleClassName(itemStyle)}>
      {
        onClick ?
          <button
            type = 'button'
            className = {Style.getStyleClassName(contentStyle)}
            disabled = {disabled}
            aria-current = {selected || undefined}
            onClick = {onClick}
          >
            {content}
          </button> :
          <div className = {Style.getStyleClassName(contentStyle)}>{content}</div>
      }
      {actions ? <div style = {{ display: 'flex', alignItems: 'center', flexShrink: 0, paddingRight: 16 }}>{actions}</div> : ''}
    </li>
  );
};
