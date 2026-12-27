import React, { useRef } from 'react';
import { describe, it, expect } from 'vitest';
import { fireEvent, render, screen } from '../test-utils.tsx';
import { AppBar } from '../../src/navigation/AppBar.tsx';

const Page = () => {
  const ref = useRef<HTMLDivElement | null>(null);
  return (
    <div ref = {ref} data-testid = 'scroller'>
      <AppBar title = 'Rankings' scrollRef = {ref} />
    </div>
  );
};

const fill = () => getComputedStyle(screen.getByRole('banner')).backgroundColor;

describe('AppBar', () => {
  it('shows the title, subtitle and both slots', () => {
    render(<AppBar title = 'Rankings' subtitle = 'Division 1' leading = {<button>Menu</button>} actions = {<button>Share</button>} size = 'large' />);
    expect(screen.getByRole('heading', { name: 'Rankings' })).toBeTruthy();
    expect(screen.queryByText('Division 1')).not.toBeNull();
    expect(screen.getAllByRole('button').map((b) => b.textContent)).toEqual(['Menu', 'Share']);
  });

  it('puts children where the title goes', () => {
    render(<AppBar title = 'Rankings'><input aria-label = 'Search' /></AppBar>);
    expect(screen.queryByRole('heading')).toBeNull();
    expect(screen.getByRole('textbox')).toBeTruthy();
  });

  it('fills in once the scroller moves, and clears at the top again', () => {
    render(<Page />);
    const scroller = screen.getByTestId('scroller');
    const resting = fill();

    scroller.scrollTop = 40;
    fireEvent.scroll(scroller);
    expect(fill()).not.toBe(resting);

    scroller.scrollTop = 0;
    fireEvent.scroll(scroller);
    expect(fill()).toBe(resting);
  });
});
