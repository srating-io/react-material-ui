import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '../test-utils.tsx';
import userEvent from '@testing-library/user-event';
import { NavigationBar } from '../../src/navigation/NavigationBar.tsx';

const options = [
  { label: 'Home', value: 'home', icon: <i>home</i>, selectedIcon: <i>home filled</i> },
  { label: 'Games', value: 'games', icon: <i>games</i>, badge: 3 },
  { label: 'Picks', value: 'picks', icon: <i>picks</i>, disabled: true },
];

describe('NavigationBar', () => {
  it('marks the current page and swaps in its selected icon', () => {
    render(<NavigationBar options = {options} value = 'home' onChange = {() => {}} />);
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeTruthy();

    const [home, games] = screen.getAllByRole('button');
    expect(home.getAttribute('aria-current')).toBe('page');
    expect(games.hasAttribute('aria-current')).toBe(false);
    expect(screen.queryByText('home filled')).not.toBeNull();
    expect(screen.queryByText('home')).toBeNull();
    expect(screen.queryByText('3')).not.toBeNull();
  });

  it('works from the keyboard and calls onChange for the current page as well', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<NavigationBar options = {options} value = 'home' onChange = {onChange} />);

    await user.tab();
    await user.keyboard('{Enter}');
    await user.tab();
    await user.keyboard(' ');
    expect(onChange.mock.calls).toEqual([['home'], ['games']]);
  });

  it('skips a disabled destination', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<NavigationBar options = {options} value = {null} onChange = {onChange} />);
    await user.click(screen.getAllByRole('button')[2]);
    expect(onChange).not.toHaveBeenCalled();
  });
});
