'use client';

import { useTheme } from '../contexts/themeContext.tsx';
import { Typography } from '../text/Typography.tsx';
import CheckCircleOutlineIcon from '@esmalley/react-material-icons/CheckCircleOutline';
import CloseIcon from '@esmalley/react-material-icons/Close';
import ErrorOutlineIcon from '@esmalley/react-material-icons/ErrorOutline';
import InfoIcon from '@esmalley/react-material-icons/Info';
import WarningIcon from '@esmalley/react-material-icons/Warning';
import { Color, Style } from '@esmalley/ts-utils';

export type AlertType = 'info' | 'success' | 'warning' | 'error';

const ICONS = {
  info: InfoIcon,
  success: CheckCircleOutlineIcon,
  warning: WarningIcon,
  error: ErrorOutlineIcon,
};

/**
 * A message that stays on the page. For one that goes away on its own, use a Toast.
 */
export const Alert = (
  {
    type = 'info',
    title,
    icon,
    action,
    onClose,
    style = {},
    children,
  }:
  {
    type?: AlertType;
    title?: string;
    /** replaces the icon of the type, null removes it */
    icon?: React.JSX.Element | null;
    /** a Button or a link, on the right */
    action?: React.ReactNode;
    /** shows a close button. Hiding the alert is up to the caller */
    onClose?: () => void;
    style?: React.CSSProperties;
    children?: React.ReactNode;
  },
) => {
  const theme = useTheme();
  const color = theme[type].main;
  const Icon = ICONS[type];

  const alertStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'flex-start',
    flexWrap: 'wrap',
    gap: 12,
    padding: '10px 12px',
    borderRadius: 4,
    border: `1px solid ${Color.alphaColor(color, 0.5)}`,
    backgroundColor: Color.alphaColor(color, 0.12),
    color: theme.text.primary,
    ...style,
  };

  const closeStyle = {
    display: 'flex',
    padding: 2,
    border: 'none',
    borderRadius: 4,
    backgroundColor: 'transparent',
    color: 'inherit',
    cursor: 'pointer',
    '&:hover': { backgroundColor: theme.action.hover },
  };

  return (
    // alert interrupts a screen reader, status waits its turn
    <div className = {Style.getStyleClassName(alertStyle)} role = {type === 'error' || type === 'warning' ? 'alert' : 'status'}>
      {icon === null ? '' : <span style = {{ display: 'flex', color }}>{icon || <Icon style = {{ fontSize: 22 }} />}</span>}
      <div style = {{ flex: '1 1 160px', minWidth: 0 }}>
        {title ? <Typography type = 'body1' style = {{ color: 'inherit', fontWeight: 500 }}>{title}</Typography> : ''}
        {typeof children === 'string' ? <Typography type = 'body2' style = {{ color: 'inherit', lineHeight: '22px' }}>{children}</Typography> : children}
      </div>
      {action}
      {
        onClose ?
          <button type = 'button' aria-label = 'Close' className = {Style.getStyleClassName(closeStyle)} onClick = {onClose}>
            <CloseIcon style = {{ fontSize: 18 }} />
          </button>
          : ''
      }
    </div>
  );
};
