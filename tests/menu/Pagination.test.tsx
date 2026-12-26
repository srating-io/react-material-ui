import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { render, screen } from '../test-utils.tsx';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from '../../src/contexts/themeContext.tsx';
import { Pagination } from '../../src/menu/Pagination.tsx';
import { getPaginationItems } from '../../src/menu/_paginationItems.ts';

describe('getPaginationItems', () => {
  it('shows every page while they fit', () => {
    expect(getPaginationItems(1, 7, 1)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(getPaginationItems(1, 1, 1)).toEqual([1]);
  });

  it('leaves gaps around the current page', () => {
    expect(getPaginationItems(4, 10, 1)).toEqual([1, 2, 3, 4, 5, null, 10]);
    expect(getPaginationItems(5, 10, 1)).toEqual([1, null, 4, 5, 6, null, 10]);
    expect(getPaginationItems(7, 10, 1)).toEqual([1, null, 6, 7, 8, 9, 10]);
  });

  it('always has the same length, the current page, and no gap that hides nothing', () => {
    for (const siblings of [0, 1, 2]) {
      for (let count = siblings * 2 + 6; count < 20; count++) {
        for (let page = 1; page <= count; page++) {
          const items = getPaginationItems(page, count, siblings);
          expect(items).toHaveLength(siblings * 2 + 5);
          expect(items).toContain(page);
          items.forEach((item, i) => {
            if (item === null) {
              expect((items[i + 1] as number) - (items[i - 1] as number)).toBeGreaterThan(1);
            }
          });
        }
      }
    }
  });
});

describe('Pagination', () => {
  it('reports the page and stops at the ends', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Pagination page = {1} count = {10} onChange = {onChange} />);

    expect((screen.getByRole('button', { name: 'Previous page' }) as HTMLButtonElement).disabled).toBe(true);
    await user.click(screen.getByRole('button', { name: 'Next page' }));
    await user.click(screen.getByRole('button', { name: 'Page 10' }));
    await user.click(screen.getByRole('button', { name: 'Page 1' }));
    expect(onChange.mock.calls).toEqual([[2], [10]]);
    expect(screen.getByRole('button', { name: 'Page 1' }).getAttribute('aria-current')).toBe('page');
  });

  it('renders on the server', () => {
    expect(renderToString(<ThemeProvider theme = 'dark'><Pagination page = {2} count = {3} onChange = {() => {}} /></ThemeProvider>)).toContain('Page 3');
  });
});
