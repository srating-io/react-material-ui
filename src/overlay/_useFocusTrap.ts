'use client';

import { RefObject, useEffect, useRef } from 'react';
import { isTopOverlay } from './_overlayStack.ts';

const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

let restoringFocus = false;

/** True only while a closing overlay is handing focus back, so a focus handler can tell it apart. */
export const isRestoringFocus = () => restoringFocus;

const getFocusable = (node: HTMLElement): HTMLElement[] => {
  return Array.from(node.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((element) => element.tabIndex >= 0);
};

/**
 * Keeps Tab inside `ref` while `active`, then hands focus back to whatever had it before.
 */
export const useFocusTrap = (
  { ref, active, overlayId }:
  { ref: RefObject<HTMLElement | null>; active: boolean; overlayId: string },
) => {
  const wasActive = useRef(false);
  const previousFocus = useRef<Element | null>(null);

  // read during render, because an autoFocus child has already taken focus by the time effects run
  if (active && !wasActive.current && typeof document !== 'undefined') {
    previousFocus.current = document.activeElement;
  }

  useEffect(() => {
    wasActive.current = active;
  }, [active]);

  useEffect(() => {
    const node = ref.current;
    if (!active || !node) {
      return undefined;
    }

    // the container and not its first field: a Select opens on focus, and a phone shows its keyboard
    if (!node.contains(document.activeElement)) {
      node.focus({ preventScroll: true });
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      // a Menu or Plane opened from in here portals outside of this node, so leave Tab to it
      if (e.key !== 'Tab' || !isTopOverlay(overlayId)) {
        return;
      }

      const elements = getFocusable(node);
      if (!elements.length) {
        e.preventDefault();
        node.focus();
        return;
      }

      const first = elements[0];
      const last = elements[elements.length - 1];
      const current = document.activeElement;
      const isOutside = !node.contains(current);

      if (e.shiftKey && (current === first || current === node || isOutside)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (current === last || isOutside)) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);

      const current = document.activeElement;
      const previous = previousFocus.current;

      // only when focus is still ours to give back, the caller may have moved it on purpose
      if (
        previous instanceof HTMLElement &&
        previous.isConnected &&
        (!current || current === document.body || node.contains(current))
      ) {
        restoringFocus = true;
        previous.focus({ preventScroll: true });
        restoringFocus = false;
      }
    };
  }, [active, overlayId, ref]);
};
