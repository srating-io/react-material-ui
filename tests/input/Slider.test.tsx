import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { fireEvent, render, screen } from '../test-utils.tsx';
import { ThemeProvider } from '../../src/contexts/themeContext.tsx';
import { Slider } from '../../src/input/Slider.tsx';

const handle = (name: string) => screen.getByRole('slider', { name }) as HTMLInputElement;
// react listens to the native input event, a settled drag also fires change
const drag = (node: HTMLElement, value: number) => fireEvent.input(node, { target: { value: String(value) } });

describe('Slider', () => {
  it('reports a number on every step', () => {
    const onChange = vi.fn();
    render(<Slider label = 'Volume' defaultValue = {20} onChange = {onChange} />);
    drag(handle('Volume'), 35);
    expect(onChange).toHaveBeenLastCalledWith(35);
    expect(handle('Volume').value).toBe('35');
  });

  it('calls onChangeEnd only when it settles', () => {
    const onChangeEnd = vi.fn();
    render(<Slider label = 'Volume' defaultValue = {20} onChangeEnd = {onChangeEnd} />);
    drag(handle('Volume'), 35);
    expect(onChangeEnd).not.toHaveBeenCalled();
    handle('Volume').dispatchEvent(new Event('change', { bubbles: true }));
    expect(onChangeEnd.mock.calls).toEqual([[35]]);
  });

  it('does not let the handles of a range cross', () => {
    const onChange = vi.fn();
    render(<Slider label = 'Price' defaultValue = {[20, 60]} onChange = {onChange} />);

    drag(handle('Price minimum'), 80);
    expect(onChange).toHaveBeenLastCalledWith([60, 60]);
    drag(handle('Price maximum'), 10);
    expect(onChange).toHaveBeenLastCalledWith([60, 60]);
    drag(handle('Price maximum'), 90);
    expect(onChange).toHaveBeenLastCalledWith([60, 90]);
  });

  it('formats the value it shows and announces', () => {
    render(<Slider label = 'Price' value = {5} showValue formatValue = {(v) => `$${v}`} onChange = {() => {}} />);
    expect(screen.queryByText('$5')).not.toBeNull();
    expect(handle('Price').getAttribute('aria-valuetext')).toBe('$5');
  });

  it('renders on the server', () => {
    expect(renderToString(<ThemeProvider theme = 'dark'><Slider defaultValue = {[1, 2]} /></ThemeProvider>)).toContain('range');
  });
});
