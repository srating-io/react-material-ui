'use client';

import { useTheme } from '../contexts/themeContext.tsx';
import { Typography } from '../text/Typography.tsx';
import ExpandMoreIcon from '@esmalley/react-material-icons/ExpandMore';
import { Style } from '@esmalley/ts-utils';
import { useId, useState } from 'react';

/**
 * One section that opens and closes. To keep a single one open in a group, control `open` from the parent.
 */
export const Accordion = (
  {
    title,
    summary,
    icon,
    endContent,
    open: openProp,
    defaultOpen = false,
    onToggle,
    disabled = false,
    keepMounted = false,
    style = {},
    headerStyle = {},
    contentStyle = {},
    children,
  }:
  {
    title: React.ReactNode;
    /** a line under the title, shown only while closed */
    summary?: string;
    icon?: React.JSX.Element;
    /** sits before the arrow, for a count or a status. It is inside the button, so nothing clickable */
    endContent?: React.ReactNode;
    open?: boolean;
    defaultOpen?: boolean;
    onToggle?: (open: boolean) => void;
    disabled?: boolean;
    /** render the content while closed, so its state survives and a crawler can read it */
    keepMounted?: boolean;
    style?: React.CSSProperties;
    headerStyle?: React.CSSProperties;
    contentStyle?: React.CSSProperties;
    children: React.ReactNode;
  },
) => {
  const theme = useTheme();
  const id = useId();
  const [internalOpen, setInternalOpen] = useState(defaultOpen);

  const isOpen = openProp !== undefined ? openProp : internalOpen;

  const handleToggle = () => {
    if (openProp === undefined) {
      setInternalOpen(!isOpen);
    }
    if (onToggle) {
      onToggle(!isOpen);
    }
  };

  const buttonStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    width: '100%',
    minHeight: 48,
    padding: '6px 8px',
    border: 'none',
    borderRadius: 4,
    backgroundColor: 'transparent',
    color: disabled ? theme.text.disabled : theme.text.primary,
    fontSize: 'inherit',
    textAlign: 'left',
    cursor: disabled ? 'not-allowed' : 'pointer',
    transition: 'background-color 150ms cubic-bezier(0.4, 0, 0.2, 1) 0ms',
    ...(disabled ? {} : { '&:hover': { backgroundColor: theme.action.hover } }),
    ...headerStyle,
  };

  const arrowStyle: React.CSSProperties = {
    display: 'flex',
    color: disabled ? theme.text.disabled : theme.text.secondary,
    transition: 'transform 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
    transform: isOpen ? 'rotate(180deg)' : 'none',
  };

  return (
    <div style = {style}>
      <button
        type = 'button'
        id = {`${id}-header`}
        className = {Style.getStyleClassName(buttonStyle)}
        disabled = {disabled}
        aria-expanded = {isOpen}
        aria-controls = {isOpen || keepMounted ? `${id}-content` : undefined}
        onClick = {handleToggle}
      >
        {icon ? <span style = {{ display: 'flex' }}>{icon}</span> : ''}
        <span style = {{ flex: 1, minWidth: 0 }}>
          {/* spans, since a button may not hold a heading or a paragraph */}
          <Typography type = 'caption' style = {{ display: 'block', color: 'inherit', fontSize: '1rem', fontWeight: 500, lineHeight: 1.5 }}>{title}</Typography>
          {
            summary && !isOpen ?
              <Typography type = 'caption' style = {{ display: 'block', color: theme.text.secondary, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{summary}</Typography>
              : ''
          }
        </span>
        {endContent}
        <span style = {arrowStyle}><ExpandMoreIcon style = {{ fontSize: 24 }} /></span>
      </button>
      {
        isOpen || keepMounted ?
          <div id = {`${id}-content`} role = 'region' aria-labelledby = {`${id}-header`} style = {{ padding: '4px 8px 12px 8px', ...contentStyle, ...(isOpen ? {} : { display: 'none' }) }}>
            {children}
          </div>
          : ''
      }
    </div>
  );
};
