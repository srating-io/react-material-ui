'use client';

import { useTheme } from '../contexts/themeContext.tsx';
import { Style } from '@esmalley/ts-utils';
import { useState } from 'react';

export type BreadcrumbItem = {
  label: string;
  href?: string;
  /** for a client side router: call preventDefault, then navigate */
  onClick?: (e: React.MouseEvent<HTMLElement>) => void;
};

/**
 * The path to the current page. The last item is that page, so it is not a link.
 */
export const Breadcrumbs = (
  {
    items,
    maxItems,
    separator = '/',
    ariaLabel = 'Breadcrumbs',
    style = {},
  }:
  {
    items: BreadcrumbItem[];
    /** past this many, the middle folds into a button that shows the rest */
    maxItems?: number;
    separator?: React.ReactNode;
    ariaLabel?: string;
    style?: React.CSSProperties;
  },
) => {
  const theme = useTheme();
  const [isExpanded, setIsExpanded] = useState(false);

  const listStyle: React.CSSProperties = {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: '4px 8px',
    margin: 0,
    padding: 0,
    listStyle: 'none',
    fontSize: '0.875rem',
    ...style,
  };

  const linkStyle = {
    padding: 0,
    border: 'none',
    backgroundColor: 'transparent',
    color: theme.link.primary,
    font: 'inherit',
    textDecoration: 'none',
    cursor: 'pointer',
    '&:hover': { textDecoration: 'underline' },
  };

  const renderItem = (item: BreadcrumbItem, isLast: boolean) => {
    if (isLast) {
      return <span aria-current = 'page' style = {{ color: theme.text.primary }}>{item.label}</span>;
    }
    if (item.href) {
      return <a href = {item.href} className = {Style.getStyleClassName(linkStyle)} onClick = {item.onClick}>{item.label}</a>;
    }
    if (item.onClick) {
      return <button type = 'button' className = {Style.getStyleClassName(linkStyle)} onClick = {item.onClick}>{item.label}</button>;
    }
    return <span style = {{ color: theme.text.secondary }}>{item.label}</span>;
  };

  const crumbs = items.map((item, index) => ({ key: `${index}-${item.label}`, node: renderItem(item, index === items.length - 1) }));

  if (maxItems && !isExpanded && items.length > Math.max(maxItems, 2)) {
    // the first one stays, and the rest of the room goes to the end of the path
    const tail = Math.max(maxItems - 1, 1);
    crumbs.splice(1, items.length - tail - 1, {
      key: 'more',
      node: <button type = 'button' aria-label = 'Show the full path' className = {Style.getStyleClassName(linkStyle)} onClick = {() => setIsExpanded(true)}>…</button>,
    });
  }

  return (
    <nav aria-label = {ariaLabel}>
      <ol className = {Style.getStyleClassName(listStyle)}>
        {crumbs.map((crumb, index) => (
          <li key = {crumb.key} style = {{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {index ? <span aria-hidden style = {{ display: 'flex', color: theme.text.secondary }}>{separator}</span> : ''}
            {crumb.node}
          </li>
        ))}
      </ol>
    </nav>
  );
};
