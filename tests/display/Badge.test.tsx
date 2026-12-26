import React from 'react';
import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import { render, screen } from '../test-utils.tsx';
import { ThemeProvider } from '../../src/contexts/themeContext.tsx';
import { IconButton } from '../../src/buttons/IconButton.tsx';
import { Badge } from '../../src/display/Badge.tsx';

describe('Badge', () => {
  it('shows the count, capped at max', () => {
    const { container, rerender } = render(<Badge count = {5}>x</Badge>);
    expect(container.textContent).toContain('x5');
    rerender(<Badge count = {12} max = {9}>x</Badge>);
    expect(container.textContent).toContain('x9+');
  });

  it('hides a count of 0, but not a dot', () => {
    const { rerender } = render(<Badge count = {0} ariaLabel = 'unread'>x</Badge>);
    expect(screen.queryByRole('img', { name: 'unread' })).toBeNull();
    rerender(<Badge dot ariaLabel = 'unread'>x</Badge>);
    expect(screen.getByRole('img', { name: 'unread' }).textContent).toBe('');
  });

  it('still backs the badge of an IconButton', () => {
    render(<IconButton icon = {<i />} value = 'a' onClick = {() => {}} badge = {1200} />);
    expect(screen.queryByText('99+')).not.toBeNull();
  });

  it('keeps the IconButton badge inside its bottom-right corner', () => {
    render(<IconButton icon = {<i />} value = 'a' onClick = {() => {}} badge = {3} />);
    const style = getComputedStyle(screen.getByText('3'));
    expect(style.bottom).toBe('0px');
    expect(style.right).toBe('0px');
    expect(style.transform).toBe('none');
  });

  it('does not remount what it wraps when the count appears', () => {
    const { container, rerender } = render(<Badge count = {0}><input /></Badge>);
    const input = container.querySelector('input');
    rerender(<Badge count = {1}><input /></Badge>);
    expect(container.querySelector('input')).toBe(input);
  });

  it('renders on the server', () => {
    expect(renderToString(<ThemeProvider theme = 'dark'><Badge count = {3}>x</Badge></ThemeProvider>)).toContain('3');
  });
});
