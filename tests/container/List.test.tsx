import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '../test-utils.tsx';
import userEvent from '@testing-library/user-event';
import { List } from '../../src/container/List.tsx';
import { ListItem } from '../../src/container/ListItem.tsx';

describe('List', () => {
  it('is a list of plain rows without onClick', () => {
    render(<List ariaLabel = 'Teams'><ListItem primary = 'Duke' secondary = 'ACC' /><ListItem primary = 'Kansas' /></List>);
    expect(screen.getByRole('list', { name: 'Teams' })).toBeTruthy();
    expect(screen.getAllByRole('listitem').length).toBe(2);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('clicks the row from anywhere but its actions', async () => {
    const user = userEvent.setup();
    const onRow = vi.fn();
    const onAction = vi.fn();
    render(<List><ListItem primary = 'Duke' trailing = '12-1' onClick = {onRow} actions = {<button onClick = {onAction}>Remove</button>} /></List>);

    await user.click(screen.getByText('12-1'));
    expect(onRow).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Remove' }));
    expect(onAction).toHaveBeenCalledTimes(1);
    expect(onRow).toHaveBeenCalledTimes(1);
  });

  it('marks the selected row and blocks a disabled one', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<List><ListItem primary = 'Duke' selected onClick = {onClick} /><ListItem primary = 'Kansas' disabled onClick = {onClick} /></List>);

    const [duke, kansas] = screen.getAllByRole('button');
    expect(duke.getAttribute('aria-current')).toBe('true');
    await user.click(kansas);
    expect(onClick).not.toHaveBeenCalled();
  });
});
