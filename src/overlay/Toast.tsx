'use client';

import { useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { Paper } from '../container/Paper.tsx';
import { Typography } from '../text/Typography.tsx';
import CloseIcon from '@esmalley/react-material-icons/Close';
import { IconButton } from '../buttons/IconButton.tsx';
import InfoIcon from '@esmalley/react-material-icons/Info';
import WarningIcon from '@esmalley/react-material-icons/Warning';
import CheckCircleOutlineIcon from '@esmalley/react-material-icons/CheckCircleOutline';
import { useTheme } from '../contexts/themeContext.tsx';
import { Color, Objector, Style, toaster, ToastItem } from '@esmalley/ts-utils';

export const getToaster = () => {
  return toaster;
};


export const Toast = (
  {
    style = {},
  }:
  {
    style?: React.CSSProperties | Record<string, unknown>;
  },
) => {
  const theme = useTheme();
  const [mounted, setMounted] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  // Keep track of which IDs are currently fading out
  const [exiting, setExiting] = useState<Set<number>>(new Set());

  useEffect(() => {
    setMounted(true);
    // Subscribe to state changes in the manager
    const unsubscribe = getToaster().subscribe((updatedToasts) => {
      setToasts([...updatedToasts]); // Create a new reference to trigger re-render
    });
    return unsubscribe;
  }, []);

  const handleClose = (id: number) => {
    setExiting((prev) => new Set(prev).add(id));
  };

  const onAnimationEnd = (id: number, isExiting: boolean) => {
    if (isExiting) {
      // Once the fade-out animation finishes, remove it from the manager
      getToaster().remove(id);
      setExiting((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  // If unmounted or no toasts, render nothing
  if (!mounted || (toasts.length === 0 && exiting.size === 0)) return null;

  const target = (typeof document !== 'undefined' && (document.getElementById('menu-root') || document.body)) as HTMLElement;
  if (!target) return null;

  const containerStyle = {
    position: 'fixed',
    bottom: 32,
    left: '50%',
    transform: 'translateX(-50%)',
    zIndex: Style.getZIndex().toast,
    display: 'flex',
    flexDirection: 'column-reverse',
    alignItems: 'center',
    gap: '14px',
    pointerEvents: 'none',
  };

  Objector.extender(containerStyle, style);

  const toastStyle = {
    pointerEvents: 'auto',
    display: 'flex',
    alignItems: 'center',
    minWidth: '300px',
    maxWidth: 'min(560px, calc(100vw - 32px))',
    minHeight: 48,
    boxSizing: 'border-box',
    padding: '4px 4px 4px 16px',
    borderRadius: Style.getShape().extraSmall,
    color: theme.color.inverseOnSurface,
    backgroundColor: theme.color.inverseSurface,
    animation: `toastSlideUp ${Style.getMotion().fastSpatial} forwards`,
    '@keyframes toastSlideUp': {
      '0%': {
        transform: 'translateY(100%)',
        opacity: 0,
      },
      '100%': {
        transform: 'translateY(0)',
        opacity: 1,
      },
    },
    '@keyframes toastFadeOut': {
      '0%': { opacity: 1, transform: 'scale(1)' },
      '100%': { opacity: 0, transform: 'scale(0.95)' },
    },
  };

  const toastContainerStyle: React.CSSProperties = {
    flexGrow: 1,
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  };

  const lineStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
  };

  // Use React Portal to render strictly into document.body
  return ReactDOM.createPortal(
    <div className = {Style.getStyleClassName(containerStyle)}>
      {toasts.map((t, index) => {
        const isExiting = t.exiting;
        const tStyle = Objector.deepClone(toastStyle);
        // Override animation if exiting
        if (isExiting) {
          tStyle.animation = 'toastFadeOut 0.3s ease-out forwards';
        }

        // the surface is the same for every type, so the icon is what tells them apart
        const getIconStyle = (color: string) => ({
          color: Color.getTextColor(color, theme.color.inverseSurface),
          marginRight: 8,
          fontSize: 20,
          flexShrink: 0,
        });

        let icon = <InfoIcon style = {getIconStyle(theme.color.inversePrimary)} />;

        if (t.type === 'success') {
          icon = <CheckCircleOutlineIcon style = {getIconStyle(theme.success.main)} />;
        }

        if (t.type === 'error') {
          icon = <WarningIcon style = {getIconStyle(theme.error.main)} />;
        }

        return (
          <Paper
            key = {t.id ?? `toast-${index}`}
            style = {tStyle}
            elevation={6}
            // Trigger the final removal when animation finishes
            onAnimationEnd={() => {
              if (isExiting) {
                getToaster().remove(t.id);
              }
            }}
          >
            <div className = {Style.getStyleClassName(toastContainerStyle)}>
              <div className = {Style.getStyleClassName(lineStyle)}>
                {icon}
                <Typography style = {{ color: 'inherit' }} type = 'bodyMedium'>{t.message}</Typography>
              </div>
              <IconButton style={{ color: theme.color.inverseOnSurface }} icon = {<CloseIcon style = {{ fontSize: 20 }} />} value = 'close' onClick={() => toaster.requestClose(t.id)} />
            </div>
          </Paper>
        );
      })}
    </div>,
    target,
  );
};

