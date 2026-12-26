'use client';

import { useEffect, useId, useRef } from 'react';

type OverlayEntry = {
  id: string;
  onEscape: (e: KeyboardEvent) => void;
};

// every open overlay, oldest first, so Escape only ever closes the one on top
const stack: OverlayEntry[] = [];

export const isTopOverlay = (id: string): boolean => {
  return stack.length > 0 && stack[stack.length - 1].id === id;
};

const handleKeyDown = (e: KeyboardEvent) => {
  // an Escape that cancels an IME composition is not meant for the overlay
  if (e.key !== 'Escape' || e.isComposing || !stack.length) {
    return;
  }

  stack[stack.length - 1].onEscape(e);
};

const addOverlay = (entry: OverlayEntry) => {
  if (!stack.length) {
    document.addEventListener('keydown', handleKeyDown);
  }
  stack.push(entry);
};

const removeOverlay = (entry: OverlayEntry) => {
  const index = stack.indexOf(entry);
  if (index > -1) {
    stack.splice(index, 1);
  }

  if (!stack.length) {
    document.removeEventListener('keydown', handleKeyDown);
  }
};

let scrollLocks = 0;
let previousOverflow = '';
let previousPaddingRight = '';

const lockScroll = () => {
  if (scrollLocks === 0) {
    const { body, documentElement } = document;
    const scrollbarWidth = window.innerWidth - documentElement.clientWidth;

    previousOverflow = body.style.overflow;
    previousPaddingRight = body.style.paddingRight;

    // hold the space the scrollbar took, or the page jumps sideways
    if (scrollbarWidth > 0) {
      const padding = parseFloat(window.getComputedStyle(body).paddingRight) || 0;
      body.style.paddingRight = `${padding + scrollbarWidth}px`;
    }
    body.style.overflow = 'hidden';
  }
  scrollLocks += 1;
};

const unlockScroll = () => {
  scrollLocks -= 1;
  if (scrollLocks === 0) {
    document.body.style.overflow = previousOverflow;
    document.body.style.paddingRight = previousPaddingRight;
  }
};

/**
 * Puts an overlay on the stack while it is open. Returns its id, for `isTopOverlay`.
 */
export const useOverlay = (
  { open, onEscape, scrollLock = false }:
  { open: boolean; onEscape: (e: KeyboardEvent) => void; scrollLock?: boolean },
): string => {
  const id = useId();

  // read through a ref, so an inline handler does not re-register and jump the overlay to the top
  const onEscapeRef = useRef(onEscape);
  useEffect(() => {
    onEscapeRef.current = onEscape;
  });

  useEffect(() => {
    if (!open) {
      return undefined;
    }

    const entry: OverlayEntry = { id, onEscape: (e) => onEscapeRef.current(e) };
    addOverlay(entry);

    return () => removeOverlay(entry);
  }, [open, id]);

  useEffect(() => {
    if (!open || !scrollLock) {
      return undefined;
    }

    lockScroll();
    return unlockScroll;
  }, [open, scrollLock]);

  return id;
};
