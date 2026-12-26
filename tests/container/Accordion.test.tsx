import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { render, screen } from '../test-utils.tsx';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from '../../src/contexts/themeContext.tsx';
import { Accordion } from '../../src/container/Accordion.tsx';

const header = () => screen.getByRole('button');

describe('Accordion', () => {
  it('opens and closes with the mouse and the keyboard', async () => {
    const user = userEvent.setup();
    render(<Accordion title = 'Rules' summary = 'Short'>Body</Accordion>);
    expect(screen.queryByText('Body')).toBeNull();
    expect(screen.queryByText('Short')).not.toBeNull();

    await user.click(header());
    expect(header().getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByRole('region').id).toBe(header().getAttribute('aria-controls'));
    expect(screen.queryByText('Short')).toBeNull();

    await user.keyboard('{Enter}');
    expect(screen.queryByText('Body')).toBeNull();
  });

  it('only asks when it is controlled', async () => {
    const user = userEvent.setup();
    const onToggle = vi.fn();
    render(<Accordion title = 'Rules' open = {false} onToggle = {onToggle}>Body</Accordion>);
    await user.click(header());
    expect(onToggle).toHaveBeenCalledWith(true);
    expect(screen.queryByText('Body')).toBeNull();
  });

  it('keeps closed content in the page but hidden, whatever its display style', () => {
    render(<Accordion title = 'Rules' keepMounted contentStyle = {{ display: 'flex' }}>Body</Accordion>);
    expect(screen.getByText('Body').style.display).toBe('none');
  });

  it('does not open when disabled', async () => {
    const user = userEvent.setup();
    render(<Accordion title = 'Rules' disabled>Body</Accordion>);
    await user.click(header());
    expect(screen.queryByText('Body')).toBeNull();
  });

  it('renders on the server', () => {
    expect(renderToString(<ThemeProvider theme = 'dark'><Accordion title = 'Rules' defaultOpen>Body</Accordion></ThemeProvider>)).toContain('Body');
  });
});
