import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '../test-utils.tsx';
import userEvent from '@testing-library/user-event';
import { Switch } from '../../src/input/Switch.tsx';

describe('Switch', () => {
  it('toggles with Space, Enter and a click', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Switch label = 'Alerts' onChange = {onChange} />);

    const control = screen.getByRole('switch', { name: 'Alerts' });
    await user.tab();
    expect(document.activeElement).toBe(control);

    await user.keyboard(' ');
    expect(control.getAttribute('aria-checked')).toBe('true');
    await user.keyboard('{Enter}');
    expect(control.getAttribute('aria-checked')).toBe('false');
    await user.click(control);
    expect(onChange.mock.calls).toEqual([[true], [false], [true]]);
  });

  it('toggles once while a key is held, and still blocks the page scroll', () => {
    const onChange = vi.fn();
    render(<Switch label = 'Alerts' onChange = {onChange} />);
    const control = screen.getByRole('switch');

    fireEvent.keyDown(control, { key: ' ' });
    // fireEvent returns false when the default was prevented
    expect(fireEvent.keyDown(control, { key: ' ', repeat: true })).toBe(false);
    fireEvent.keyDown(control, { key: 'Enter', repeat: true });
    expect(onChange.mock.calls).toEqual([[true]]);
  });

  it('follows a controlled value', () => {
    render(<Switch ariaLabel = 'Dark mode' value onChange = {() => {}} />);
    expect(screen.getByRole('switch', { name: 'Dark mode' }).getAttribute('aria-checked')).toBe('true');
  });

  it('is skipped by Tab and ignores clicks when disabled', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Switch label = 'Alerts' disabled onChange = {onChange} />);

    await user.tab();
    expect(document.activeElement).toBe(document.body);
    await user.click(screen.getByRole('switch'));
    expect(onChange).not.toHaveBeenCalled();
  });
});
