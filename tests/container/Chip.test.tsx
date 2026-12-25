import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '../test-utils.tsx';
import userEvent from '@testing-library/user-event';
import { Chip } from '../../src/container/Chip.tsx';

describe('Chip', () => {
  it('renders chip with title text', () => {
    render(<Chip title="React 19" value="react" />);
    expect(document.body.contains(screen.getByText('React 19'))).toBe(true);
  });

  it('clicking delete icon only triggers onDelete and does not trigger onClick', async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();
    const handleDelete = vi.fn();

    render(
      <Chip title="Removable" value="tag-1" onClick={handleClick} onDelete={handleDelete} />,
    );

    const deleteButton = screen.getByRole('button');
    await user.click(deleteButton);

    expect(handleDelete).toHaveBeenCalledTimes(1);
    expect(handleDelete).toHaveBeenCalledWith(expect.anything(), 'tag-1');
    expect(handleClick).not.toHaveBeenCalled();
  });

  it('clicking chip body only triggers onClick and not onDelete', async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();
    const handleDelete = vi.fn();

    render(
      <Chip title="Clickable Tag" value="tag-2" onClick={handleClick} onDelete={handleDelete} />,
    );

    await user.click(screen.getByText('Clickable Tag'));

    expect(handleClick).toHaveBeenCalledTimes(1);
    expect(handleClick).toHaveBeenCalledWith(expect.anything(), 'tag-2');
    expect(handleDelete).not.toHaveBeenCalled();
  });

  it('renders filled variant without errors', () => {
    render(<Chip title="Filled Chip" value="filled" filled />);
    expect(document.body.contains(screen.getByText('Filled Chip'))).toBe(true);
  });

  it('shows a count, including zero, and none when it is left out', () => {
    const { rerender, container } = render(<Chip title="Open" value="open" count={0} />);
    expect(container.textContent).toBe('Open0');

    rerender(<Chip title="Open" value="open" />);
    expect(container.textContent).toBe('Open');
  });

  it('lets the caller color the count, selected or not', () => {
    const { rerender } = render(<Chip title="Open" value="open" count={12} countStyle={{ backgroundColor: 'rgb(1, 2, 3)', color: 'rgb(4, 5, 6)' }} />);
    const getBox = () => screen.getByText('12').parentElement as HTMLElement;
    expect(getBox().style.backgroundColor).toBe('rgb(1, 2, 3)');
    expect(getBox().style.color).toBe('rgb(4, 5, 6)');

    rerender(<Chip title="Open" value="open" count={12} filled countStyle={{ backgroundColor: 'rgb(1, 2, 3)' }} />);
    expect(getBox().style.backgroundColor).toBe('rgb(1, 2, 3)');

    rerender(<Chip title="Open" value="open" count={12} />);
    expect(getBox().style.backgroundColor).not.toBe('rgb(1, 2, 3)');
  });

  it('clicking the count triggers onClick', async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();
    render(<Chip title="Open" value="open" count={12} onClick={handleClick} />);

    await user.click(screen.getByText('12'));
    expect(handleClick).toHaveBeenCalledWith(expect.anything(), 'open');
  });

  it('is a button that reports whether it is selected', () => {
    const { rerender } = render(<Chip title="Open" value="open" filled={false} onClick={() => {}} />);
    expect(screen.getByRole('button').getAttribute('aria-pressed')).toBe('false');

    rerender(<Chip title="Open" value="open" filled onClick={() => {}} />);
    expect(screen.getByRole('button').getAttribute('aria-pressed')).toBe('true');

    rerender(<Chip title="Open" value="open" onClick={() => {}} />);
    expect(screen.getByRole('button').hasAttribute('aria-pressed')).toBe(false);
  });
});
