import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '../test-utils.tsx';
import userEvent from '@testing-library/user-event';
import { Menu, MenuOption } from '../../src/menu/Menu.tsx';

const anchor = () => {
  const node = document.createElement('div');
  document.body.appendChild(node);
  return node;
};

describe('Menu roles and disabled rows', () => {
  it('is a menu of items by default and a listbox of options on request', () => {
    const options: MenuOption[] = [
      { value: 'a', label: 'A', selectable: true, selected: true },
      { value: 'b', label: 'B', selectable: true },
    ];
    const node = anchor();
    const { rerender } = render(<Menu open options = {options} anchor = {node} onClose = {() => {}} />);
    expect(screen.getByRole('menu', { hidden: true })).toBeTruthy();
    expect(screen.getAllByRole('menuitem', { hidden: true })).toHaveLength(2);

    rerender(<Menu open role = 'listbox' options = {options} anchor = {node} onClose = {() => {}} />);
    const rows = screen.getAllByRole('option', { hidden: true });
    expect(rows.map((row) => row.getAttribute('aria-selected'))).toEqual(['true', 'false']);
  });

  it('steps over a disabled row and reports the highlighted one', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const onActiveChange = vi.fn();
    const options: MenuOption[] = [
      { value: 'a', label: 'A', selectable: true, disabled: true, onSelect },
      { value: 'b', label: 'B', selectable: true, onSelect },
    ];
    render(<Menu open id = 'm' options = {options} anchor = {anchor()} onClose = {() => {}} onActiveChange = {onActiveChange} />);

    await user.keyboard('{ArrowDown}');
    expect(onActiveChange).toHaveBeenLastCalledWith('m-1');
    await user.keyboard('{Enter}');
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect.mock.calls[0][0].value).toBe('b');
  });
});
