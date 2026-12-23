import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { render, screen } from '../test-utils.tsx';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from '../../src/contexts/themeContext.tsx';
import { Breadcrumbs } from '../../src/menu/Breadcrumbs.tsx';

const items = ['Home', 'Teams', 'East', 'Boston', 'Roster'].map((label) => ({ label, href: `/${label}` }));
const links = () => screen.queryAllByRole('link').map((link) => link.textContent);

describe('Breadcrumbs', () => {
  it('links everything but the current page', () => {
    render(<Breadcrumbs items = {items} />);
    expect(links()).toEqual(['Home', 'Teams', 'East', 'Boston']);
    expect(screen.getByText('Roster').getAttribute('aria-current')).toBe('page');
  });

  it('lets a router take the click', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn((e: React.MouseEvent) => e.preventDefault());
    render(<Breadcrumbs items = {[{ label: 'Home', href: '/', onClick }, { label: 'Teams' }]} />);
    await user.click(screen.getByRole('link', { name: 'Home' }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('folds the middle and opens it again', async () => {
    const user = userEvent.setup();
    render(<Breadcrumbs items = {items} maxItems = {3} />);
    expect(links()).toEqual(['Home', 'Boston']);
    await user.click(screen.getByRole('button', { name: 'Show the full path' }));
    expect(links()).toEqual(['Home', 'Teams', 'East', 'Boston']);
  });

  it('does not fold a path that fits', () => {
    render(<Breadcrumbs items = {items} maxItems = {5} />);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('renders on the server', () => {
    expect(renderToString(<ThemeProvider theme = 'dark'><Breadcrumbs items = {items} /></ThemeProvider>)).toContain('Roster');
  });
});
