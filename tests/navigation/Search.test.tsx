import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { act, render, screen } from '../test-utils.tsx';
import userEvent from '@testing-library/user-event';
import { Search } from '../../src/navigation/Search.tsx';

const getOptions = (onSelect = () => {}) => [
  { value: 'duke', label: 'Duke', selectable: true, group: 'Teams', onSelect },
  { value: 'unc', label: 'North Carolina', selectable: true, group: 'Teams', onSelect },
];

describe('Search', () => {
  it('opens on typing and not on focus alone', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Search options = {getOptions()} onChange = {onChange} />);

    await user.click(screen.getByRole('combobox'));
    expect(screen.queryByRole('listbox')).toBeNull();

    await user.keyboard('du');
    expect(onChange.mock.calls).toEqual([['d'], ['du']]);
    expect(screen.getByRole('listbox', { name: 'Search' })).toBeTruthy();
    expect(screen.queryByText('Teams')).not.toBeNull();
  });

  it('clears, closes and runs the option when one is picked', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const onChange = vi.fn();
    render(<Search options = {getOptions(onSelect)} onChange = {onChange} />);

    await user.type(screen.getByRole('combobox'), 'd');
    await user.click(screen.getByText('Duke'));
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenLastCalledWith('');
    expect((screen.getByRole('combobox') as HTMLInputElement).value).toBe('');
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('submits on Enter only while nothing is highlighted', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const onSubmit = vi.fn();
    render(<Search options = {getOptions(onSelect)} onSubmit = {onSubmit} />);

    await user.type(screen.getByRole('combobox'), 'du{ArrowDown}{Enter}');
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSubmit).not.toHaveBeenCalled();

    await user.type(screen.getByRole('combobox'), 'xyz{Enter}');
    expect(onSubmit.mock.calls).toEqual([['xyz']]);
  });

  it('says when it is loading and when there is nothing', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Search options = {[]} loading />);
    await user.type(screen.getByRole('combobox'), 'x');
    expect(screen.queryByText('Loading...')).not.toBeNull();

    rerender(<Search options = {[]} />);
    expect(screen.queryByText('No results')).not.toBeNull();
  });

  it('closes on Escape and stays closed on blur', async () => {
    const user = userEvent.setup();
    render(<Search options = {getOptions()} />);
    await user.type(screen.getByRole('combobox'), 'd{Escape}');
    await user.tab();
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('closes on Tab, so Enter works on whatever is focused next', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<><Search options = {getOptions()} /><button type = 'button' onClick = {onClick}>Next</button></>);
    await user.type(screen.getByRole('combobox'), 'd');
    await user.tab();
    expect(screen.queryByRole('listbox')).toBeNull();

    screen.getByText('Next').focus();
    await user.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('stays closed when focus comes back', async () => {
    const user = userEvent.setup();
    render(<Search options = {getOptions()} />);
    const input = screen.getByRole('combobox');
    await user.type(input, 'd{Escape}');
    act(() => { input.blur(); input.focus(); });
    expect(screen.queryByRole('listbox')).toBeNull();

    await user.keyboard('{ArrowDown}');
    expect(screen.queryByRole('listbox')).not.toBeNull();
  });
});
