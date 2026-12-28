import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '../test-utils.tsx';
import userEvent from '@testing-library/user-event';
import { Color } from '@esmalley/ts-utils';
import { Button } from '../../src/buttons/Button.tsx';

describe('Button', () => {
  it('renders button with title text', () => {
    render(<Button title="Click Me" value="test-btn" onClick={() => {}} />);
    const button = screen.getByRole('button', { name: /click me/i });
    expect(document.body.contains(button)).toBe(true);
  });

  it('defaults htmlType to "button" to prevent accidental form submission', () => {
    render(<Button title="Submit" value="submit-btn" onClick={() => {}} />);
    const button = screen.getByRole('button', { name: /submit/i });
    expect(button.getAttribute('type')).toBe('button');
  });

  it('allows setting htmlType to "submit" explicitly', () => {
    render(<Button title="Submit Form" value="submit-btn" htmlType="submit" onClick={() => {}} />);
    const button = screen.getByRole('button', { name: /submit form/i });
    expect(button.getAttribute('type')).toBe('submit');
  });

  it('calls onClick with synthetic event and value when clicked', async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();

    render(<Button title="Save" value="save-action" onClick={handleClick} />);
    await user.click(screen.getByRole('button', { name: /save/i }));

    expect(handleClick).toHaveBeenCalledTimes(1);
    expect(handleClick).toHaveBeenCalledWith(expect.anything(), 'save-action');
  });

  it('sets disabled attribute when disabled is true', () => {
    render(<Button title="Disabled" value="disabled-btn" disabled onClick={() => {}} />);
    const button = screen.getByRole('button', { name: /disabled/i }) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
  });

  it('draws a border and no fill when outline is true', () => {
    render(<Button title="Outline" value="outline-btn" outline onClick={() => {}} />);
    const style = getComputedStyle(screen.getByRole('button', { name: /outline/i }));
    expect(style.borderTopStyle).toBe('solid');
    expect(style.borderTopWidth).toBe('1px');
    expect(style.backgroundColor).toBe('rgba(0, 0, 0, 0)');
  });

  it('keeps the outline when ink is also set', () => {
    render(<Button title="Both" value="both-btn" ink outline onClick={() => {}} />);
    expect(getComputedStyle(screen.getByRole('button', { name: /both/i })).borderTopStyle).toBe('solid');
  });

  it('does not fill a disabled outline button', () => {
    render(<Button title="Off" value="off-btn" outline disabled onClick={() => {}} />);
    const style = getComputedStyle(screen.getByRole('button', { name: /off/i }));
    expect(style.borderTopStyle).toBe('solid');
    expect(style.backgroundColor).toBe('rgba(0, 0, 0, 0)');
  });

  it('dims a disabled button in dark mode instead of lighting it up', () => {
    render(<Button title="Off" value="off-btn" disabled onClick={() => {}} />, { theme: 'dark' });
    expect(getComputedStyle(screen.getByRole('button')).backgroundColor).toBe('rgba(227, 226, 230, 0.12)');
  });

  it('leaves filled and ink buttons without a border', () => {
    render(<Button title="Filled" value="filled-btn" onClick={() => {}} />);
    render(<Button title="Ink" value="ink-btn" ink onClick={() => {}} />);
    expect(getComputedStyle(screen.getByRole('button', { name: /filled/i })).borderTopStyle).toBe('none');
    expect(getComputedStyle(screen.getByRole('button', { name: /ink/i })).borderTopStyle).toBe('none');
  });

  it('uses the text color it is given as is, with or without a fill', () => {
    render(<Button title = 'Sport' value = '1' ink buttonStyle = {{ color: '#fff' }} onClick = {() => {}} />, { theme: 'light' });
    expect(getComputedStyle(screen.getByRole('button')).color).toBe('rgb(255, 255, 255)');
  });

  it('keeps its text readable on a fill the caller picked', () => {
    const fills = ['#1976d2', '#388e3c', '#f44336', '#ffa000'];
    render(<>{fills.map((fill) => <Button key = {fill} title = {fill} value = {fill} buttonStyle = {{ backgroundColor: fill }} onClick = {() => {}} />)}</>);

    fills.forEach((fill) => {
      const text = getComputedStyle(screen.getByRole('button', { name: fill })).color.match(/\d+/g)!.map(Number) as [number, number, number];
      expect(Color.getContrastRatio(text, Color.hexToRgb(fill))).toBeGreaterThanOrEqual(4.5);
      // neutral, not a tint of the primary
      expect(new Set(text).size).toBe(1);
    });
  });

  it('accepts a fill that is not a hex color', () => {
    render(<Button title = 'Clear' value = '1' buttonStyle = {{ backgroundColor: 'transparent' }} onClick = {() => {}} />);
    expect(screen.getByRole('button')).toBeTruthy();
  });
});
