'use client';

import { Color, Style } from '@esmalley/ts-utils';
import React, { useRef } from 'react';
import { createPortal } from 'react-dom';
import { Paper } from '../container/Paper.tsx';
import { useTheme } from '../contexts/themeContext.tsx';
import { useOverlay } from './_overlayStack.ts';
import { useFocusTrap } from './_useFocusTrap.ts';

export const Drawer = (
  {
    open,
    position = 'left',
    onClose,
    closeOnEscape = true,
    ariaLabel,
    children,
  }:
  {
    open: boolean;
    position?: string;
    onClose: () => void;
    closeOnEscape?: boolean;
    /** names the drawer for a screen reader */
    ariaLabel?: string;
    children: React.JSX.Element;
  },
) => {
  const theme = useTheme();

  // The drawer stays mounted while closed so it can transition off-screen, which
  // means it cannot use the `if (!open) return null` guard the other overlays use.
  // Gate on mount instead, so `document` is never touched during a server render.
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const drawerRef = useRef<HTMLDivElement | null>(null);

  const overlayId = useOverlay({
    open,
    scrollLock: true,
    onEscape: () => {
      if (closeOnEscape) {
        onClose();
      }
    },
  });

  useFocusTrap({ ref: drawerRef, active: open && mounted, overlayId });

  const backdropStyle = {
    position: 'fixed',
    inset: 0, /* same as top: 0, right: 0, bottom: 0, left: 0 */
    backgroundColor: Color.alphaColor(theme.color.scrim, 0.32),
    zIndex: Style.getZIndex().drawer,
    opacity: open ? 1 : 0,
    visibility: open ? 'visible' : 'hidden',
    transition: 'opacity 0.2s cubic-bezier(0.4, 0, 0.2, 1), visibility 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
  };

  const containerStyle: React.CSSProperties = {
    position: 'fixed',
    zIndex: Style.getZIndex().drawer + 1,
    boxShadow: Style.getShadow(1),
    // hidden takes closed content out of the tab order. Only closing delays it, since an element
    // that is still hidden when the drawer opens cannot be focused
    visibility: open ? 'visible' : 'hidden',
    transition: `transform 0.2s cubic-bezier(0.4, 0, 0.2, 1), visibility 0s ${open ? '0s' : '0.2s'}`,
    overflowY: 'auto',
    outline: 'none',
  };

  const { large, extraLarge } = Style.getShape();

  if (position === 'top') {
    containerStyle.borderRadius = `0 0 ${extraLarge}px ${extraLarge}px`;
    containerStyle.top = 0;
    containerStyle.left = 0;
    containerStyle.right = 0;
    containerStyle.transform = 'translateY(-100%)';
  } else if (position === 'left') {
    containerStyle.borderRadius = `0 ${large}px ${large}px 0`;
    containerStyle.top = 0;
    containerStyle.left = 0;
    containerStyle.bottom = 0;
    containerStyle.transform = 'translateX(-100%)';
  } else if (position === 'right') {
    containerStyle.borderRadius = `${large}px 0 0 ${large}px`;
    containerStyle.top = 0;
    containerStyle.right = 0;
    containerStyle.bottom = 0;
    containerStyle.transform = 'translateX(100%)';
  } else if (position === 'bottom') {
    containerStyle.borderRadius = `${extraLarge}px ${extraLarge}px 0 0`;
    containerStyle.left = 0;
    containerStyle.right = 0;
    containerStyle.bottom = 0;
    containerStyle.transform = 'translateY(100%)';
  }

  if (open && (position === 'left' || position === 'right')) {
    containerStyle.transform = 'translateX(0)';
  }

  if (open && (position === 'top' || position === 'bottom')) {
    containerStyle.transform = 'translateY(0)';
  }

  if (!mounted) {
    return null;
  }

  const target = (typeof document !== 'undefined' && (document.getElementById('menu-root') || document.body)) as HTMLElement;
  if (!target) {
    return null;
  }

  return createPortal(
    <>
      <div
        className={Style.getStyleClassName(backdropStyle)}
        onClick={onClose}
      />
      <div
        ref = {drawerRef}
        className = {Style.getStyleClassName(containerStyle)}
        role = 'dialog'
        aria-modal = 'true'
        aria-label = {ariaLabel}
        tabIndex = {-1}
      >
        <Paper style = {{ minHeight: '100%', boxShadow: 'none', borderRadius: 'inherit', backgroundColor: theme.color.surfaceContainerLow }}>
          {children}
        </Paper>
      </div>
    </>,
    target,
  );
};

