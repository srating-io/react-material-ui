import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '../test-utils.tsx';
import userEvent from '@testing-library/user-event';
import { Fab } from '../../src/buttons/Fab.tsx';
import { Tooltip } from '../../src/overlay/Tooltip.tsx';

describe('Fab', () => {
  it('is named by aria-label, or by its title', () => {
    render(<><Fab icon = {<i />} value = 'up' aria-label = 'Scroll to top' onClick = {() => {}} /><Fab icon = {<i />} value = 'add' title = 'Create' onClick = {() => {}} /></>);
    expect(screen.getByRole('button', { name: 'Scroll to top' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Create' })).toBeTruthy();
  });

  it('calls onClick with its value', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Fab icon = {<i />} value = 'add' title = 'Create' onClick = {onClick} />);
    await user.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledWith(expect.anything(), 'add');
  });

  it('works inside a Tooltip', async () => {
    const user = userEvent.setup();
    render(<Tooltip text = 'Full screen' delay = {0}><Fab icon = {<i />} value = 'full' aria-label = 'Full screen' onClick = {() => {}} /></Tooltip>);
    await user.hover(screen.getByRole('button'));
    expect((await screen.findByRole('tooltip')).textContent).toBe('Full screen');
  });

  it('looks and acts disabled, and can submit a form', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Fab icon = {<i />} value = 'add' title = 'Create' htmlType = 'submit' disabled onClick = {onClick} />);
    const button = screen.getByRole('button') as HTMLButtonElement;
    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();
    expect(button.type).toBe('submit');
    expect(getComputedStyle(button).boxShadow).toBe('none');
  });
});
