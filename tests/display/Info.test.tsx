import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { render, screen } from '../test-utils.tsx';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from '../../src/contexts/themeContext.tsx';
import { Info } from '../../src/display/Info.tsx';

describe('Info', () => {
  it('interrupts a screen reader only for a warning or an error', () => {
    render(<><Info>Saved</Info><Info type = 'error'>Failed</Info></>);
    expect(screen.getByRole('status').textContent).toBe('Saved');
    expect(screen.getByRole('alert').textContent).toBe('Failed');
  });

  it('has a close button only when it can close', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const { rerender } = render(<Info>Saved</Info>);
    expect(screen.queryByRole('button')).toBeNull();

    rerender(<Info onClose = {onClose}>Saved</Info>);
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('can go without an icon', () => {
    const { container } = render(<Info icon = {null}>Saved</Info>);
    expect(container.querySelector('svg')).toBeNull();
  });

  it('is outlined with a light tint by default', () => {
    render(<Info>Saved</Info>);
    expect(getComputedStyle(screen.getByRole('status')).backgroundColor).not.toBe('rgb(41, 182, 246)');
  });

  it('fills with the color of the type, with dark text on the dark theme', () => {
    render(<Info variant = 'filled'>Saved</Info>);
    const style = getComputedStyle(screen.getByRole('status'));
    expect(style.backgroundColor).toBe('rgb(41, 182, 246)');
    expect(style.color).toBe('rgb(18, 18, 18)');
  });

  it('fills with white text on the light theme', () => {
    render(<Info variant = 'filled' type = 'success'>Saved</Info>, { theme: 'light' });
    const style = getComputedStyle(screen.getByRole('status'));
    expect(style.backgroundColor).toBe('rgb(46, 125, 50)');
    expect(style.color).toBe('rgb(255, 255, 255)');
  });

  it('lets the caller style win', () => {
    render(<Info variant = 'filled' style = {{ backgroundColor: '#7b1fa2', color: '#ffffff' }}>Saved</Info>);
    const style = getComputedStyle(screen.getByRole('status'));
    expect(style.backgroundColor).toBe('rgb(123, 31, 162)');
    expect(style.color).toBe('rgb(255, 255, 255)');
  });

  it('renders on the server', () => {
    expect(renderToString(<ThemeProvider theme = 'dark'><Info title = 'Heads up' type = 'warning' /></ThemeProvider>)).toContain('Heads up');
  });
});
