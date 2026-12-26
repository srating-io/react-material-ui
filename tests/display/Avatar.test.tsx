import React from 'react';
import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import { fireEvent, render, screen } from '../test-utils.tsx';
import { ThemeProvider } from '../../src/contexts/themeContext.tsx';
import { Avatar } from '../../src/display/Avatar.tsx';

const avatar = () => screen.getByRole('img', { name: 'Ada King Lovelace' });

describe('Avatar', () => {
  it('uses the first and last initial', () => {
    render(<Avatar name = 'Ada King Lovelace' />);
    expect(avatar().textContent).toBe('AL');
  });

  it('falls back when the picture fails, and tries a new one', () => {
    const { rerender } = render(<Avatar name = 'Ada King Lovelace' src = '/a.png' />);
    expect(avatar().tagName).toBe('IMG');
    fireEvent.error(avatar());
    expect(avatar().textContent).toBe('AL');

    rerender(<Avatar name = 'Ada King Lovelace' src = '/b.png' />);
    expect(avatar().tagName).toBe('IMG');
  });

  it('shows an icon when there is nothing else', () => {
    const { container } = render(<Avatar />);
    expect(container.querySelector('svg')).not.toBeNull();
  });

  it('renders on the server', () => {
    expect(renderToString(<ThemeProvider theme = 'dark'><Avatar name = 'zoe' /></ThemeProvider>)).toContain('Z');
  });
});
