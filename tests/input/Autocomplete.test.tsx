import React, { useState } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { render, screen } from '../test-utils.tsx';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from '../../src/contexts/themeContext.tsx';
import { Inputs } from '../../src/input/Inputs.ts';
import { Autocomplete, AutocompleteOption } from '../../src/input/Autocomplete.tsx';

const options = [
  { value: 1, label: 'Boston Celtics' },
  { value: 2, label: 'Denver Nuggets' },
  { value: 3, label: 'Detroit Pistons' },
];
const input = () => screen.getByRole('combobox', { name: 'Team' }) as HTMLInputElement;
const rows = () => screen.queryAllByRole('option', { hidden: true }).map((row) => row.textContent);

describe('Autocomplete', () => {
  it('filters as you type and picks with the mouse', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Autocomplete label = 'Team' options = {options} onChange = {onChange} />);

    await user.click(input());
    expect(rows()).toHaveLength(3);
    await user.keyboard('de');
    expect(rows()).toEqual(['Denver Nuggets', 'Detroit Pistons']);

    await user.click(screen.getByText('Denver Nuggets'));
    expect(onChange.mock.calls).toEqual([[2, options[1]]]);
    expect(input().value).toBe('Denver Nuggets');
    expect(input().getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(input());
  });

  it('picks with the keyboard', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Autocomplete label = 'Team' options = {options} onChange = {onChange} />);

    await user.tab();
    expect(input().getAttribute('aria-expanded')).toBe('false');
    await user.keyboard('{ArrowDown}');
    expect(input().getAttribute('aria-expanded')).toBe('true');
    await user.keyboard('t{ArrowDown}');
    expect(document.getElementById(input().getAttribute('aria-activedescendant') || '')?.textContent).toBe('Boston Celtics');
    await user.keyboard('{Enter}');
    expect(onChange).toHaveBeenCalledWith(1, options[0]);
  });

  it('puts the picked label back when the search is abandoned', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Autocomplete label = 'Team' options = {options} defaultValue = {1} onChange = {onChange} />);

    await user.click(input());
    await user.keyboard('zzz');
    expect(screen.queryByText('No results')).not.toBeNull();
    await user.tab();
    expect(input().value).toBe('Boston Celtics');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('clears the value when the text is emptied', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Autocomplete label = 'Team' options = {options} defaultValue = {1} onChange = {onChange} />);
    await user.clear(input());
    await user.tab();
    expect(onChange.mock.calls).toEqual([[null, null]]);
    expect(input().value).toBe('');
  });

  it('keeps text that matches nothing when freeText is on', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Autocomplete label = 'Team' options = {options} freeText onChange = {onChange} />);

    await user.click(input());
    await user.keyboard('Seattle{Enter}');
    expect(onChange).toHaveBeenLastCalledWith('Seattle', null);
    expect(input().value).toBe('Seattle');

    await user.clear(input());
    await user.keyboard('denver nuggets');
    await user.tab();
    expect(onChange).toHaveBeenLastCalledWith(2, options[1]);
  });

  it('leaves filtering to onSearch and remembers a pick the results no longer hold', async () => {
    const user = userEvent.setup();
    const Remote = () => {
      const [results, setResults] = useState<AutocompleteOption[]>([]);
      return <Autocomplete label = 'Team' options = {results} onSearch = {(text) => setResults(text === 'x' ? [{ value: 9, label: 'Remote' }] : [])} />;
    };
    render(<Remote />);

    await user.click(input());
    await user.keyboard('x');
    await user.click(screen.getByText('Remote'));
    await user.keyboard('y');
    await user.tab();
    expect(input().value).toBe('Remote');
  });

  it('blocks a save while required and nothing is picked', async () => {
    const user = userEvent.setup();
    const inputHandler = new Inputs();
    render(<Autocomplete label = 'Team' options = {options} required inputHandler = {inputHandler} />);

    expect(inputHandler.getErrors()).toHaveLength(1);
    await user.click(input());
    await user.keyboard('bos');
    await user.tab();
    expect(inputHandler.getErrors()).toHaveLength(1);
  });

  it('renders on the server', () => {
    expect(renderToString(<ThemeProvider theme = 'dark'><Autocomplete options = {options} defaultValue = {2} /></ThemeProvider>)).toContain('Denver Nuggets');
  });
});
