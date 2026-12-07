import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '../test-utils.tsx';
import userEvent from '@testing-library/user-event';
import { Paper } from '../../src/container/Paper.tsx';

describe('Paper', () => {
  it('renders children inside paper surface', () => {
    render(<Paper>Paper Surface Content</Paper>);
    expect(document.body.contains(screen.getByText('Paper Surface Content'))).toBe(true);
  });

  it('renders with transparency without throwing', () => {
    render(<Paper transparency={0.5}>Transparent Paper</Paper>);
    expect(document.body.contains(screen.getByText('Transparent Paper'))).toBe(true);
  });

  it('renders with hover and transparency without color conversion crash', () => {
    render(<Paper transparency={0.7} hover>Hoverable Paper</Paper>);
    expect(document.body.contains(screen.getByText('Hoverable Paper'))).toBe(true);
  });

  it('handles click events when onClick is provided', async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();

    render(<Paper onClick={handleClick}>Clickable Paper</Paper>);
    await user.click(screen.getByText('Clickable Paper'));

    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  // a fragment here split title and surface into separate Columns cells
  it('renders title and surface as a single element', () => {
    render(<div data-testid='host'><Paper title='Paper Title'>Titled Content</Paper></div>);
    const host = screen.getByTestId('host');

    expect(host.children.length).toBe(1);
    expect(host.firstElementChild?.contains(screen.getByText('Paper Title'))).toBe(true);
    expect(host.firstElementChild?.contains(screen.getByText('Titled Content'))).toBe(true);
  });

  it('renders a titleIcon alone as a single element', () => {
    render(<div data-testid='host'><Paper titleIcon={<span>Icon</span>}>Icon Content</Paper></div>);
    const host = screen.getByTestId('host');

    expect(host.children.length).toBe(1);
    expect(host.firstElementChild?.contains(screen.getByText('Icon'))).toBe(true);
  });
});
