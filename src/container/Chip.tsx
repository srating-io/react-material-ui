'use client';

import { useTheme } from '../contexts/themeContext.tsx';
import { Style } from '@esmalley/ts-utils';
import { Typography } from '../text/Typography.tsx';
import CancelIcon from '@esmalley/react-material-icons/Cancel';
import { getStateStyle } from '../_stateStyle.ts';

export const Chip = (
  {
    title,
    value,
    count,
    square = false,
    filled,
    onClick,
    onDelete,
    style = {},
    countStyle = {},
  }:
  {
    title: string;
    value: string|number;
    /** shown in a colored box at the end of the chip */
    count?: string | number;
    /** tighter corners */
    square?: boolean;
    /** pass true or false, not undefined, on a chip that toggles so screen readers hear its state */
    filled?: boolean;
    onClick?: (e: React.SyntheticEvent, value: string | number) => void
    onDelete?: (e: React.SyntheticEvent, value: string | number) => void
    style?: React.CSSProperties;
    /** merged last onto the count box, a backgroundColor here replaces the default fill */
    countStyle?: React.CSSProperties;
  },
) => {
  const theme = useTheme();

  const height = 32;
  const hasCount = count !== undefined && count !== null;

  const { color } = theme;
  const shape = Style.getShape();

  const cStyle: React.CSSProperties = {
    color: color.onSurfaceVariant,
    padding: onDelete ? '0px 6px 0px 12px' : '0px 12px',
    margin: 0,
    height,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: square ? shape.extraSmall : shape.small,
    overflow: 'hidden',
    whiteSpace: 'nowrap',
    ...(onClick ? getStateStyle(theme) : {}),
    ...style,
  };

  const textStyle: React.CSSProperties = {
    color: cStyle.color,
    fontWeight: 500,
    lineHeight: 'initial',
  };

  if (onClick) {
    cStyle.cursor = 'pointer';
  }

  if (filled) {
    cStyle.backgroundColor = color.secondaryContainer;
    cStyle.color = color.onSecondaryContainer;
    textStyle.color = color.onSecondaryContainer;
  } else {
    // a custom text color takes the border along
    cStyle.border = style.border || `1px solid ${style.color || color.outlineVariant}`;
  }

  const countBoxStyle: React.CSSProperties = {
    color: filled ? color.onSecondary : color.onSecondaryContainer,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'stretch',
    minWidth: 30,
    padding: '0px 6px',
    // out to the chip's own edge, past its padding
    margin: onDelete ? '0px 0px 0px 10px' : '0px -12px 0px 10px',
    backgroundColor: filled ? color.secondary : color.secondaryContainer,
    ...countStyle,
  };

  const handleClick = (e: React.MouseEvent) => {
    if (onClick) {
      onClick(e, value);
    }
  };

  const handleDelete = (e: React.SyntheticEvent) => {
    e.stopPropagation();
    if (onDelete) {
      onDelete(e, value);
    }
  };

  return (
    <div
      className={Style.getStyleClassName(cStyle)}
      onClick={handleClick}
      // a button cannot hold the delete button inside it
      role={onClick && !onDelete ? 'button' : undefined}
      aria-pressed={onClick && !onDelete ? filled : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick(e, value);
        }
      } : undefined}
    >
      <Typography style = {textStyle} type = 'caption'>{title}</Typography>
      {hasCount ? (
        <span style={countBoxStyle}>
          <Typography style = {{ color: 'inherit', fontWeight: 700, lineHeight: 'initial' }} type = 'caption'>{count}</Typography>
        </span>
      ) : ''}
      {onDelete ? (
        <div
          role="button"
          tabIndex={0}
          style={{ display: 'flex', marginLeft: '5px', cursor: 'pointer' }}
          onClick={handleDelete}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleDelete(e);
            }
          }}
        >
          <CancelIcon style={{ fontSize: '20px' }} />
        </div>
      ) : ''}
    </div>
  );
};

