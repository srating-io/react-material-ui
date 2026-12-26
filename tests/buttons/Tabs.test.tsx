import React, { useState } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { render, screen } from '../test-utils.tsx';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from '../../src/contexts/themeContext.tsx';
import { Tab } from '../../src/buttons/Tab.tsx';
import { Tabs } from '../../src/buttons/Tabs.tsx';

const options = [
  { label: 'One', value: 'one' },
  { label: 'Two', value: 'two', disabled: true },
  { label: 'Three', value: 'three' },
];
const tab = (name: string) => screen.getByRole('tab', { name });

describe('Tabs', () => {
  it('picks on click, but not the picked or a disabled one', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Tabs options = {options} value = 'one' onChange = {onChange} />);

    await user.click(tab('One'));
    await user.click(tab('Two'));
    expect(onChange).not.toHaveBeenCalled();
    await user.click(tab('Three'));
    expect(onChange.mock.calls).toEqual([['three']]);
  });

  it('is one tab stop, and the arrows move without picking', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const Demo = () => {
      const [value, setValue] = useState('three');
      return <Tabs options = {options} value = {value} onChange = {(next) => { onChange(next); setValue(next); }} />;
    };
    render(<Demo />);

    await user.tab();
    expect(document.activeElement).toBe(tab('Three'));
    await user.keyboard('{ArrowRight}');
    expect(document.activeElement).toBe(tab('One'));
    await user.keyboard('{ArrowRight}');
    expect(document.activeElement).toBe(tab('Three'));
    await user.keyboard('{Home}');
    expect(onChange).not.toHaveBeenCalled();

    await user.keyboard('{Enter}');
    expect(onChange.mock.calls).toEqual([['one']]);
    expect(tab('One').getAttribute('aria-selected')).toBe('true');
  });

  it('can still be reached when nothing is picked', async () => {
    const user = userEvent.setup();
    render(<Tabs options = {options} value = {null} onChange = {() => {}} />);
    await user.tab();
    expect(document.activeElement).toBe(tab('One'));
  });

  it('shows the count of an option inside its tab, and hides a count of 0', () => {
    const { rerender } = render(<Tabs options = {[{ label: 'Unread', value: 'unread', badge: 3 }]} value = 'unread' onChange = {() => {}} />);
    expect(screen.getByRole('tab').textContent).toBe('Unread3');
    // Tabs scrolls by the offset of the button's parent, so nothing may sit between the two
    expect(screen.getByRole('tab').parentElement?.parentElement).toBe(screen.getByRole('tablist'));

    rerender(<Tabs options = {[{ label: 'Unread', value: 'unread', badge: 0 }]} value = 'unread' onChange = {() => {}} />);
    expect(screen.getByRole('tab').textContent).toBe('Unread');
  });

  it('greys out a disabled option, whatever the buttonStyle', () => {
    render(<Tabs options = {options} value = 'one' onChange = {() => {}} buttonStyle = {{ color: '#ff0000' }} />);
    expect(getComputedStyle(tab('Two')).cursor).toBe('not-allowed');
    expect(getComputedStyle(tab('Two')).color).not.toBe(getComputedStyle(tab('One')).color);
  });

  it('leaves a Tab on its own as a plain button', () => {
    render(<Tab title = 'Alone' value = {1} selected onClick = {() => {}} />);
    expect(screen.getByRole('button', { name: 'Alone' }).hasAttribute('aria-selected')).toBe(false);
  });

  it('renders on the server', () => {
    expect(renderToString(<ThemeProvider theme = 'dark'><Tabs options = {options} value = 'one' onChange = {() => {}} /></ThemeProvider>)).toContain('tablist');
  });
});
