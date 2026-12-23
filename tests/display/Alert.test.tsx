import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { render, screen } from '../test-utils.tsx';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from '../../src/contexts/themeContext.tsx';
import { Alert } from '../../src/display/Alert.tsx';

describe('Alert', () => {
  it('interrupts a screen reader only for a warning or an error', () => {
    render(<><Alert>Saved</Alert><Alert type = 'error'>Failed</Alert></>);
    expect(screen.getByRole('status').textContent).toBe('Saved');
    expect(screen.getByRole('alert').textContent).toBe('Failed');
  });

  it('has a close button only when it can close', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const { rerender } = render(<Alert>Saved</Alert>);
    expect(screen.queryByRole('button')).toBeNull();

    rerender(<Alert onClose = {onClose}>Saved</Alert>);
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('can go without an icon', () => {
    const { container } = render(<Alert icon = {null}>Saved</Alert>);
    expect(container.querySelector('svg')).toBeNull();
  });

  it('renders on the server', () => {
    expect(renderToString(<ThemeProvider theme = 'dark'><Alert title = 'Heads up' type = 'warning' /></ThemeProvider>)).toContain('Heads up');
  });
});
