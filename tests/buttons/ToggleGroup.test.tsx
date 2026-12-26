import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { render, screen } from '../test-utils.tsx';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from '../../src/contexts/themeContext.tsx';
import { ToggleGroup } from '../../src/buttons/ToggleGroup.tsx';

const options = [
  { label: 'Day', value: 'day' },
  { label: 'Week', value: 'week' },
  { label: 'Month', value: 'month', disabled: true },
];
const button = (name: string) => screen.getByRole('button', { name });

describe('ToggleGroup', () => {
  it('switches, and never to nothing', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<ToggleGroup options = {options} value = 'day' onChange = {onChange} />);
    expect(button('Day').getAttribute('aria-pressed')).toBe('true');

    await user.click(button('Day'));
    await user.click(button('Month'));
    expect(onChange).not.toHaveBeenCalled();
    await user.click(button('Week'));
    expect(onChange.mock.calls).toEqual([['week']]);
  });

  it('adds and removes with multiple, in option order', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { rerender } = render(<ToggleGroup multiple options = {options} value = {['week']} onChange = {onChange} />);
    await user.click(button('Day'));
    expect(onChange).toHaveBeenLastCalledWith(['day', 'week']);

    rerender(<ToggleGroup multiple options = {options} value = {['day', 'week']} onChange = {onChange} />);
    await user.click(button('Day'));
    expect(onChange).toHaveBeenLastCalledWith(['week']);
  });

  it('keeps the labels for a screen reader when only icons show', () => {
    render(<ToggleGroup iconOnly options = {[{ label: 'Grid', value: 1, icon: <i /> }]} value = {1} onChange = {() => {}} />);
    expect(button('Grid').textContent).toBe('');
  });

  it('keeps the label of an option without an icon when only icons show', () => {
    render(<ToggleGroup iconOnly options = {[{ label: 'Grid', value: 1, icon: <i /> }, { label: 'List', value: 2 }]} value = {1} onChange = {() => {}} />);
    expect(button('Grid').textContent).toBe('');
    expect(button('List').textContent).toBe('List');
    expect(button('List').hasAttribute('title')).toBe(false);
  });

  it('renders on the server', () => {
    expect(renderToString(<ThemeProvider theme = 'dark'><ToggleGroup options = {options} value = 'day' onChange = {() => {}} /></ThemeProvider>)).toContain('Week');
  });
});
