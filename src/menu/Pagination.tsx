'use client';

import { useTheme } from '../contexts/themeContext.tsx';
import ChevronLeftIcon from '@esmalley/react-material-icons/ChevronLeft';
import ChevronRightIcon from '@esmalley/react-material-icons/ChevronRight';
import { Color, Style } from '@esmalley/ts-utils';
import { getPaginationItems } from './_paginationItems.ts';

/**
 * Page numbers for a long list. It only reports the page, fetching or slicing is up to the caller.
 */
export const Pagination = (
  {
    page,
    count,
    onChange,
    siblings = 1,
    disabled = false,
    ariaLabel = 'Pagination',
    style = {},
  }:
  {
    /** starts at 1 */
    page: number;
    /** how many pages there are, not how many rows */
    count: number;
    onChange: (page: number) => void;
    /** how many pages to show on each side of the current one */
    siblings?: number;
    disabled?: boolean;
    ariaLabel?: string;
    style?: React.CSSProperties;
  },
) => {
  const theme = useTheme();

  if (count < 1) {
    return null;
  }

  const navStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: 4,
    ...style,
  };

  const slotStyle: React.CSSProperties = {
    boxSizing: 'border-box',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    // shrinks to the number on a narrow screen, where wrapping would strand the last arrow
    flex: '0 1 auto',
    width: 36,
    minWidth: 'min-content',
    height: 32,
    padding: '0 2px',
    color: theme.text.primary,
    fontSize: '0.875rem',
  };

  const renderButton = (key: string, label: string, target: number, content: React.ReactNode, isCurrent = false) => {
    const isBlocked = disabled || target < 1 || target > count;

    const buttonStyle = {
      ...slotStyle,
      border: 'none',
      borderRadius: 16,
      // a tint, so the text keeps its contrast in both themes
      backgroundColor: isCurrent ? Color.alphaColor(theme.info.main, 0.35) : 'transparent',
      fontFamily: 'inherit',
      cursor: isBlocked ? 'not-allowed' : 'pointer',
      opacity: isBlocked ? 0.5 : 1,
      ...(isCurrent || isBlocked ? {} : { '&:hover': { backgroundColor: theme.action.hover } }),
    };

    return (
      <button
        key = {key}
        type = 'button'
        className = {Style.getStyleClassName(buttonStyle)}
        disabled = {isBlocked}
        aria-label = {label}
        aria-current = {isCurrent ? 'page' : undefined}
        onClick = {() => {
          if (!isCurrent) {
            onChange(target);
          }
        }}
      >
        {content}
      </button>
    );
  };

  return (
    <nav className = {Style.getStyleClassName(navStyle)} aria-label = {ariaLabel}>
      {renderButton('previous', 'Previous page', page - 1, <ChevronLeftIcon style = {{ fontSize: 20 }} />)}
      {getPaginationItems(page, count, siblings).map((item, index) => {
        if (item === null) {
          return <span key = {`gap-${index}`} aria-hidden style = {slotStyle}>…</span>;
        }
        return renderButton(String(item), `Page ${item}`, item, item, item === page);
      })}
      {renderButton('next', 'Next page', page + 1, <ChevronRightIcon style = {{ fontSize: 20 }} />)}
    </nav>
  );
};
