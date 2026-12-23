import React, { createRef } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '../test-utils.tsx';
import userEvent from '@testing-library/user-event';
import { Tooltip } from '../../src/overlay/Tooltip.tsx';
import { IconButton } from '../../src/buttons/IconButton.tsx';

describe('Tooltip', () => {
  it('renders child element', () => {
    render(
      <Tooltip text="Helpful hint">
        <button>Target Element</button>
      </Tooltip>
    );
    expect(document.body.contains(screen.getByRole('button', { name: /target element/i }))).toBe(true);
  });

  it('describes the element while it is showing', async () => {
    const user = userEvent.setup();
    render(
      <Tooltip text="Deletes the row" delay={0}>
        <IconButton icon={<span>x</span>} value="x" aria-label="Delete" onClick={() => {}} />
      </Tooltip>
    );
    const button = screen.getByRole('button', { name: 'Delete' });
    expect(button.hasAttribute('aria-describedby')).toBe(false);

    await user.hover(button);
    const tooltip = screen.getByRole('tooltip');
    expect(tooltip.textContent).toBe('Deletes the row');
    expect(button.getAttribute('aria-describedby')).toBe(tooltip.id);

    await user.unhover(button);
    expect(button.hasAttribute('aria-describedby')).toBe(false);
  });

  it('preserves child ref on the wrapped element', () => {
    const buttonRef = createRef<HTMLButtonElement>();

    render(
      <Tooltip text="Tooltip Text">
        <button ref={buttonRef}>Button with Ref</button>
      </Tooltip>
    );

    expect(buttonRef.current).not.toBeNull();
    expect(buttonRef.current?.tagName).toBe('BUTTON');
    expect(buttonRef.current?.textContent).toBe('Button with Ref');
  });

  it('preserves callback refs on child element', () => {
    let capturedNode: HTMLButtonElement | null = null;
    const refCallback = (node: HTMLButtonElement | null) => {
      capturedNode = node;
    };

    render(
      <Tooltip text="Tooltip Text">
        <button ref={refCallback}>Callback Ref Button</button>
      </Tooltip>
    );

    expect(capturedNode).not.toBeNull();
    expect(capturedNode?.tagName).toBe('BUTTON');
  });

  it('calls child onClick handler alongside tooltip click handler', async () => {
    const user = userEvent.setup();
    const handleChildClick = vi.fn();

    render(
      <Tooltip text="Hint text">
        <button onClick={handleChildClick}>Click Me</button>
      </Tooltip>
    );

    await user.click(screen.getByRole('button', { name: /click me/i }));
    expect(handleChildClick).toHaveBeenCalledTimes(1);
  });
});
