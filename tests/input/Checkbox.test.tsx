import React, { useState } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { render, screen } from '../test-utils.tsx';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from '../../src/contexts/themeContext.tsx';
import { Inputs } from '../../src/input/Inputs.ts';
import { Checkbox } from '../../src/input/Checkbox.tsx';

const box = (name = 'Terms') => screen.getByRole('checkbox', { name }) as HTMLInputElement;

describe('Checkbox', () => {
  it('toggles by label, by Space and reports a boolean', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Checkbox label = 'Terms' onChange = {onChange} />);

    await user.click(screen.getByText('Terms'));
    expect(box().checked).toBe(true);
    await user.keyboard(' ');
    expect(box().checked).toBe(false);
    expect(onChange.mock.calls).toEqual([[true], [false]]);
  });

  it('follows a controlled value and does not move without one', async () => {
    const user = userEvent.setup();
    render(<Checkbox label = 'Terms' value = {false} />);
    await user.click(box());
    expect(box().checked).toBe(false);
  });

  it('stays indeterminate after a click until the caller says otherwise', async () => {
    const user = userEvent.setup();
    const Demo = () => {
      const [value, setValue] = useState(false);
      return <Checkbox label = 'Terms' indeterminate value = {value} onChange = {setValue} />;
    };
    render(<Demo />);
    expect(box().indeterminate).toBe(true);
    await user.click(box());
    expect(box().checked).toBe(true);
    expect(box().indeterminate).toBe(true);
  });

  it('blocks a save while required and unticked, and shows why once touched', async () => {
    const user = userEvent.setup();
    const inputHandler = new Inputs();
    render(<Checkbox label = 'Terms' required inputHandler = {inputHandler} />);

    expect(inputHandler.getErrors()).toHaveLength(1);
    expect(screen.queryByText('This field is required')).toBeNull();

    await user.tab();
    await user.tab();
    expect(screen.queryByText('This field is required')).not.toBeNull();
    expect(box().getAttribute('aria-invalid')).toBe('true');

    await user.click(box());
    expect(inputHandler.getErrors()).toHaveLength(0);
    expect(screen.queryByText('This field is required')).toBeNull();
  });

  it('ignores clicks when disabled', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Checkbox label = 'Terms' disabled onChange = {onChange} />);
    await user.click(screen.getByText('Terms'));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('renders on the server', () => {
    expect(renderToString(<ThemeProvider theme = 'dark'><Checkbox label = 'Terms' defaultChecked /></ThemeProvider>)).toContain('checked');
  });
});
