import React, { useState } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '../test-utils.tsx';
import userEvent from '@testing-library/user-event';
import { Modal } from '../../src/modal/Modal.tsx';
import { Drawer } from '../../src/overlay/Drawer.tsx';
import { Plane } from '../../src/overlay/Plane.tsx';
import { Menu } from '../../src/menu/Menu.tsx';
import { Tooltip } from '../../src/overlay/Tooltip.tsx';
import { Select } from '../../src/input/Select.tsx';
import { MultiSelect } from '../../src/input/MultiSelect.tsx';
import { DateInput } from '../../src/input/DateInput.tsx';

const ModalDemo = ({ children }: { children?: React.ReactNode }) => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type = 'button' onClick = {() => setOpen(true)}>opener</button>
      <Modal open = {open} onClose = {() => setOpen(false)} ariaLabel = 'demo'>
        {children || (
          <>
            <button type = 'button'>first</button>
            <button type = 'button'>last</button>
          </>
        )}
      </Modal>
    </>
  );
};

describe('overlay keyboard support', () => {
  it('closes a modal on Escape', async () => {
    const user = userEvent.setup();
    render(<ModalDemo />);

    await user.click(screen.getByText('opener'));
    expect(screen.getByRole('dialog', { name: 'demo' })).toBeTruthy();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('ignores Escape when closeOnEscape is off', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<Modal open onClose = {onClose} closeOnEscape = {false}>content</Modal>);

    await user.keyboard('{Escape}');
    expect(onClose).not.toHaveBeenCalled();
  });

  it('moves focus in, keeps Tab inside and gives focus back', async () => {
    const user = userEvent.setup();
    render(<ModalDemo />);

    await user.click(screen.getByText('opener'));
    expect(document.activeElement).toBe(screen.getByRole('dialog'));

    await user.tab();
    expect(document.activeElement).toBe(screen.getByText('first'));
    await user.tab();
    expect(document.activeElement).toBe(screen.getByText('last'));
    await user.tab();
    expect(document.activeElement).toBe(screen.getByText('first'));
    await user.tab({ shift: true });
    expect(document.activeElement).toBe(screen.getByText('last'));

    await user.keyboard('{Escape}');
    expect(document.activeElement).toBe(screen.getByText('opener'));
  });

  it('leaves an autoFocus child focused and still gives focus back', async () => {
    const user = userEvent.setup();
    render(<ModalDemo><input autoFocus aria-label = 'name' /></ModalDemo>);

    await user.click(screen.getByText('opener'));
    expect(document.activeElement).toBe(screen.getByLabelText('name'));

    await user.keyboard('{Escape}');
    expect(document.activeElement).toBe(screen.getByText('opener'));
  });

  it('closes only the top overlay', async () => {
    const user = userEvent.setup();
    const closeModal = vi.fn();
    const closePlane = vi.fn();
    const closeMenu = vi.fn();
    const anchor = document.createElement('div');
    document.body.appendChild(anchor);

    const { rerender } = render(<Modal open onClose = {closeModal}>content</Modal>);

    rerender(
      <Modal open onClose = {closeModal}>
        <Plane open onClose = {closePlane} anchor = {anchor}>plane</Plane>
      </Modal>,
    );
    await user.keyboard('{Escape}');
    expect(closePlane).toHaveBeenCalledTimes(1);
    expect(closeModal).not.toHaveBeenCalled();

    rerender(
      <Modal open onClose = {closeModal}>
        <Menu open onClose = {closeMenu} anchor = {anchor} options = {[{ value: 1, label: 'one', selectable: true }]} />
      </Modal>,
    );
    await user.keyboard('{Escape}');
    expect(closeMenu).toHaveBeenCalledTimes(1);
    expect(closeModal).not.toHaveBeenCalled();

    rerender(<Modal open onClose = {closeModal}>content</Modal>);
    await user.keyboard('{Escape}');
    expect(closeModal).toHaveBeenCalledTimes(1);
  });

  it('keeps the page locked until the last overlay closes, then restores it', () => {
    document.body.style.overflow = 'scroll';
    const view = (modal: boolean, drawer: boolean) => (
      <>
        <Modal open = {modal} onClose = {() => {}}>modal</Modal>
        <Drawer open = {drawer} onClose = {() => {}}><div>drawer</div></Drawer>
      </>
    );

    const { rerender } = render(view(true, true));
    expect(document.body.style.overflow).toBe('hidden');
    rerender(view(true, false));
    expect(document.body.style.overflow).toBe('hidden');
    rerender(view(false, false));
    expect(document.body.style.overflow).toBe('scroll');
    document.body.style.overflow = '';
  });

  it('does not reopen a tooltip when focus is handed back', async () => {
    const user = userEvent.setup();
    const Demo = () => {
      const [open, setOpen] = useState(false);
      return (
        <>
          <Tooltip text = 'hint' delay = {0} onClickRemove>
            <button type = 'button' onClick = {() => setOpen(true)}>opener</button>
          </Tooltip>
          <Modal open = {open} onClose = {() => setOpen(false)}>content</Modal>
        </>
      );
    };
    render(<Demo />);

    await user.tab();
    expect(screen.queryByText('hint')).not.toBeNull();

    await user.keyboard('{Enter}');
    expect(screen.queryByText('hint')).toBeNull();

    await user.keyboard('{Escape}');
    expect(document.activeElement).toBe(screen.getByText('opener'));
    expect(screen.queryByText('hint')).toBeNull();
  });

  it.each([['Select', Select], ['MultiSelect', MultiSelect]])('does not reopen a %s when a modal hands focus back to it', async (_name, Input) => {
    const user = userEvent.setup();
    const Demo = () => {
      const [open, setOpen] = useState(false);
      return (
        <>
          <Input options = {[{ label: 'Today', value: 'today' }]} label = 'Range' />
          <button type = 'button' onClick = {() => setOpen(true)}>opener</button>
          <Modal open = {open} onClose = {() => setOpen(false)} ariaLabel = 'demo'>content</Modal>
        </>
      );
    };
    render(<Demo />);
    const trigger = screen.getByRole('combobox', { name: 'Range' });

    await user.tab();
    await user.keyboard('{Escape}');
    // opens the modal without moving focus, as picking an option with Enter would
    fireEvent.click(screen.getByText('opener'));
    expect(document.activeElement).toBe(screen.getByRole('dialog', { name: 'demo' }));

    await user.keyboard('{Escape}');
    expect(document.activeElement).toBe(trigger);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');

    await user.keyboard(' ');
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
  });

  it('does not reopen a DateInput when a modal hands focus back to it', async () => {
    const user = userEvent.setup();
    const Demo = () => {
      const [open, setOpen] = useState(false);
      return (
        <>
          <DateInput placeholder = 'Day' />
          <button type = 'button' onClick = {() => setOpen(true)}>opener</button>
          <Modal open = {open} onClose = {() => setOpen(false)} ariaLabel = 'demo'>content</Modal>
        </>
      );
    };
    const { container } = render(<Demo />);
    const input = container.querySelector('input') as HTMLInputElement;
    // the calendar is the only thing with a button for each day
    const isCalendarOpen = () => screen.queryAllByRole('button', { name: '15' }).length > 0;

    await user.tab();
    expect(document.activeElement).toBe(input);
    expect(isCalendarOpen()).toBe(true);
    // not Escape: that waits for a closing animation, which jsdom never runs
    fireEvent.mouseDown(document.body);
    expect(isCalendarOpen()).toBe(false);

    expect(document.activeElement).toBe(input);
    fireEvent.click(screen.getByText('opener'));
    await user.keyboard('{Escape}');
    expect(document.activeElement).toBe(input);
    expect(isCalendarOpen()).toBe(false);
  });

  it('closes a drawer on Escape', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<Drawer open onClose = {onClose} ariaLabel = 'nav'><div>drawer</div></Drawer>);

    expect(screen.getByRole('dialog', { name: 'nav' })).toBeTruthy();
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
