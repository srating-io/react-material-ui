'use client';

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Paper } from '../container/Paper.tsx';
import CloseIcon from '@esmalley/react-material-icons/Close';
import { Color, Objector, Style } from '@esmalley/ts-utils';
import { useTheme } from '../contexts/themeContext.tsx';
import { useOverlay } from '../overlay/_overlayStack.ts';
import { useFocusTrap } from '../overlay/_useFocusTrap.ts';


export const Modal = (
  {
    open,
    onClose,
    type = 'paper',
    showCloseButton = false,
    closeOnEscape = true,
    ariaLabel,
    paperStyle = {},
    children,
  }:
  {
    open: boolean;
    onClose: (e: React.SyntheticEvent) => void;
    type?: 'paper' | 'custom';
    showCloseButton?: boolean;
    closeOnEscape?: boolean;
    /** names the dialog for a screen reader */
    ariaLabel?: string;
    paperStyle?: React.CSSProperties;
    // anchor: HTMLElement | null;
    children: React.ReactNode;
  },
) => {
  const theme = useTheme();
  const [mounted, setMounted] = useState(false);
  const centeringRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const overlayId = useOverlay({
    open,
    scrollLock: true,
    onEscape: (e) => {
      if (closeOnEscape) {
        // the native event has everything a caller uses, and widening the type would break them
        onClose(e as unknown as React.SyntheticEvent);
      }
    },
  });

  useFocusTrap({ ref: contentRef, active: open && mounted, overlayId });

  const zIndex = Style.getZIndex().modal;


  const backdropStyle = {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex,
    backgroundColor: Color.alphaColor(theme.color.scrim, 0.32),
    transition: `opacity ${Style.getMotion().defaultEffects}`,
    opacity: open ? 1 : 0,
    pointerEvents: open ? 'auto' : 'none', // Prevent clicks while fading out
  };

  const centeringStyle = {
    display: 'flex',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 0,
    margin: '0px 10px',
    // top: styleState.top,
    // left: styleState.left,
    // transformOrigin: styleState.transformOrigin,
    // opacity: open ? styleState.opacity : 1,
    /* The "Pop" Animation */
    // animation: animationString,

    // Define both keyframes here
    // '@keyframes pop-in': {
    //   '0%': { transform: `scale(${transformScale})`, opacity: 0 },
    //   '100%': { transform: 'scale(1)', opacity: 1 },
    // },
    // '@keyframes pop-out': {
    //   '0%': { transform: 'scale(1)', opacity: 1 },
    //   '100%': { transform: `scale(${transformScale})`, opacity: 0 },
    // },
    // animation: 'pop-scale 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards',
    // '@keyframes pop-scale': {
    //   '0%': {
    //     transform: 'scale(0.8)',
    //   },
    //   '100%': {
    //     transform: 'scale(1)',
    //   },
    // },
  };

  const contentStyle = {
    outline: 'none',
  };

  const closeContainerStyle: React.CSSProperties = {
    position: 'sticky',
    top: 0,
    right: 0,
    width: 40,
    height: 50,
    cursor: 'pointer',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    float: 'right',
    zIndex: 1, // over the content, which scrolls under it
    padding: 0,
    border: 'none',
    backgroundColor: 'transparent',
    color: 'inherit',
    fontSize: 'inherit',
  };

  const closeContainer = (
    <button type = 'button' aria-label = 'Close' className={Style.getStyleClassName(closeContainerStyle)} onClick={onClose}>
      <CloseIcon />
    </button>
  );


  if (!open || !mounted) {
    return null;
  }

  const target = (typeof document !== 'undefined' && (document.getElementById('menu-root') || document.body)) as HTMLElement;
  if (!target) {
    return null;
  }

  const getContents = () => {
    if (type === 'paper') {
      return (
        <Paper
          elevation = {6}
          style = {Objector.extender({
            minWidth: 280,
            maxWidth: 560,
            minHeight: 100,
            padding: 24,
            borderRadius: Style.getShape().extraLarge,
            backgroundColor: theme.color.surfaceContainerHigh,
          }, paperStyle)}
        >
          {children}
        </Paper>
      );
    }

    return <>{children}</>;
  };


  /**
   * Close only when the press landed on the backdrop or the centering wrapper.
   *
   * This asked whether the target was outside the content instead, which a child that portals
   * elsewhere always is: a Plane renders into the same #menu-root as a sibling, so its events
   * reach this handler through the react tree while its dom node sits outside the content. Picking
   * a date in a DateInput closed the whole modal.
   */
  const handleClose = (e: React.MouseEvent | React.TouchEvent) => {
    if (
      e.target === e.currentTarget ||
      e.target === centeringRef.current
    ) {
      e.preventDefault();
      e.stopPropagation();
      e.nativeEvent.preventDefault();
      e.nativeEvent.stopPropagation();
      e.nativeEvent.stopImmediatePropagation();
      onClose(e);
    }
  };



  return createPortal(
    <div
      className = {Style.getStyleClassName(backdropStyle)}
      onMouseDown={handleClose}
      onTouchEnd={handleClose}
    >
      <div
        className = {Style.getStyleClassName(centeringStyle)}
        ref={centeringRef}
      >
        <div
          className = {Style.getStyleClassName(contentStyle)}
          ref = {contentRef}
          role = 'dialog'
          aria-modal = 'true'
          aria-label = {ariaLabel}
          tabIndex = {-1}
          onClick = {(e) => {
            e.stopPropagation();
            e.nativeEvent.stopPropagation();
          }}
          // onAnimationEnd={handleAnimationEnd}
        >
          {showCloseButton ? closeContainer : ''}
          {getContents()}
        </div>
      </div>
    </div>,
    target,
  );
};

