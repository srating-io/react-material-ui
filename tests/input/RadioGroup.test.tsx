import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { render, screen } from '../test-utils.tsx';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from '../../src/contexts/themeContext.tsx';
import { Inputs } from '../../src/input/Inputs.ts';
import { RadioGroup } from '../../src/input/RadioGroup.tsx';

const options = [
  { value: 0, label: 'None' },
  { value: 1, label: 'One' },
  { value: 2, label: 'Two', disabled: true },
];
const radio = (name: string) => screen.getByRole('radio', { name }) as HTMLInputElement;

describe('RadioGroup', () => {
  it('picks one option and keeps the value type', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<RadioGroup label = 'Count' options = {options} onChange = {onChange} />);

    expect(screen.getByRole('radiogroup', { name: 'Count' })).toBeTruthy();
    await user.click(screen.getByText('One'));
    await user.click(screen.getByText('None'));
    expect(radio('None').checked).toBe(true);
    expect(radio('One').checked).toBe(false);
    expect(onChange.mock.calls).toEqual([[1], [0]]);
  });

  it('does not deselect when the picked option is clicked again', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<RadioGroup options = {options} defaultValue = {1} onChange = {onChange} />);
    await user.click(screen.getByText('One'));
    expect(radio('One').checked).toBe(true);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('moves with the arrow keys', async () => {
    const user = userEvent.setup();
    render(<RadioGroup options = {options} defaultValue = {0} />);
    await user.tab();
    expect(document.activeElement).toBe(radio('None'));
    await user.keyboard('{ArrowDown}');
    expect(radio('One').checked).toBe(true);
  });

  it('keeps two groups on a page apart', async () => {
    const user = userEvent.setup();
    render(
      <>
        <RadioGroup options = {[{ value: 'a', label: 'A' }]} defaultValue = 'a' />
        <RadioGroup options = {[{ value: 'b', label: 'B' }]} />
      </>,
    );
    await user.click(screen.getByText('B'));
    expect(radio('A').checked).toBe(true);
    expect(radio('B').checked).toBe(true);
  });

  it('accepts 0 as an answer to a required group', async () => {
    const user = userEvent.setup();
    const inputHandler = new Inputs();
    render(<RadioGroup options = {options} required inputHandler = {inputHandler} />);

    expect(inputHandler.getErrors()).toHaveLength(1);
    await user.tab();
    await user.tab();
    expect(screen.queryByText('This field is required')).not.toBeNull();

    await user.click(screen.getByText('None'));
    expect(inputHandler.getErrors()).toHaveLength(0);
    expect(screen.queryByText('This field is required')).toBeNull();
  });

  it('ignores a disabled option', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<RadioGroup options = {options} onChange = {onChange} />);
    await user.click(screen.getByText('Two'));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('renders on the server', () => {
    expect(renderToString(<ThemeProvider theme = 'dark'><RadioGroup options = {options} /></ThemeProvider>)).toContain('radiogroup');
  });
});
