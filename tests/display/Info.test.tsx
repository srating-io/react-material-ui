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

  it('renders on the server', () => {
    expect(renderToString(<ThemeProvider theme = 'dark'><Info title = 'Heads up' type = 'warning' /></ThemeProvider>)).toContain('Heads up');
  });
});
