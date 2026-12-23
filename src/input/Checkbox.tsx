'use client';

import { useTheme } from '../contexts/themeContext.tsx';
import { Typography } from '../text/Typography.tsx';
import { BaseInputProps, useBaseInputLogic } from './hooks/useInputLogic.ts';
import CheckBoxIcon from '@esmalley/react-material-icons/CheckBox';
import CheckBoxOutlineBlankIcon from '@esmalley/react-material-icons/CheckBoxOutlineBlank';
import IndeterminateCheckBoxIcon from '@esmalley/react-material-icons/IndeterminateCheckBox';
import { Style } from '@esmalley/ts-utils';
import { RefObject, useEffect, useId, useImperativeHandle, useRef } from 'react';

export interface CheckboxProps extends Pick<
  BaseInputProps<boolean, HTMLInputElement>,
  'inputHandler' | 'value' | 'disabled' | 'error' | 'errorMessage' | 'showError' | 'required' | 'triggerValidation' | 'onFocus' | 'onBlur'
> {
  // Text or an element, so a label can hold a link
  label?: React.ReactNode;
  // Uncontrolled initial state
  defaultChecked?: boolean;
  // Some of a group is ticked. Only changes how it looks, value is still what it holds
  indeterminate?: boolean;
  onChange?: (value: boolean) => void;
  name?: string;
  // Names the checkbox for a screen reader when there is no visible label
  ariaLabel?: string;
  style?: React.CSSProperties;
  ref?: RefObject<HTMLInputElement | null>;
}

/**
 * A native checkbox under a themed icon, so the keyboard and a form submission work as usual.
 */
export const Checkbox: React.FC<CheckboxProps> = ({
  label,
  value: valueProp,
  defaultChecked = false,
  indeterminate = false,
  onChange,
  disabled = false,
  required = false,
  showError = true,
  name,
  ariaLabel,
  style = {},
  ref,
  onBlur,
  onFocus,
  ...inputProps
}) => {
  const theme = useTheme();
  const errorId = useId();
  const inputRef = useRef<HTMLInputElement | null>(null);
  useImperativeHandle(ref, () => inputRef.current as HTMLInputElement);

  const { value, hasError, displayedErrorMessage, handlers } = useBaseInputLogic<boolean, HTMLInputElement>({
    ...inputProps,
    value: valueProp,
    defaultValue: defaultChecked,
    required,
  });

  const checked = Boolean(value);

  useEffect(() => {
    // the browser clears this on every click, and there is no attribute for it
    if (inputRef.current) {
      inputRef.current.indeterminate = indeterminate;
    }
  }, [indeterminate, checked]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.checked;

    handlers.handleIsTouched(true);
    if (valueProp === undefined) {
      handlers.handleInternalValue(next);
    }
    if (onChange) {
      onChange(next);
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    // touched on the way out, not on focus, or a click would flash the error before it ticks the box
    handlers.handleIsTouched(true);
    if (onBlur) {
      onBlur(e);
    }
  };

  const activeColor = theme.mode === 'dark' ? theme.info.light : theme.info.dark;
  let iconColor = checked || indeterminate ? activeColor : theme.text.secondary;

  if (hasError) {
    iconColor = theme.error.main;
  }
  if (disabled) {
    iconColor = theme.text.disabled;
  }

  const labelStyle: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 8,
    padding: '4px 0px',
    cursor: disabled ? 'not-allowed' : 'pointer',
    ...style,
  };

  const boxStyle: React.CSSProperties = {
    position: 'relative',
    display: 'inline-flex',
    flexShrink: 0,
    color: iconColor,
    borderRadius: 4,
  };

  // covers the icon rather than being hidden, so it stays focusable and clickable
  const inputStyle = {
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    margin: 0,
    opacity: 0,
    cursor: 'inherit',
    '&:focus-visible + span': {
      outline: `2px solid ${activeColor}`,
      borderRadius: 4,
    },
  };

  const iconStyle = { fontSize: 24 };

  let icon = <CheckBoxOutlineBlankIcon style = {iconStyle} />;
  if (indeterminate) {
    icon = <IndeterminateCheckBoxIcon style = {iconStyle} />;
  } else if (checked) {
    icon = <CheckBoxIcon style = {iconStyle} />;
  }

  const errorMessage = showError && hasError ? displayedErrorMessage : undefined;

  return (
    <div>
      <label className = {Style.getStyleClassName(labelStyle)}>
        <span className = {Style.getStyleClassName(boxStyle)}>
          <input
            ref = {inputRef}
            type = 'checkbox'
            className = {Style.getStyleClassName(inputStyle)}
            checked = {checked}
            disabled = {disabled}
            name = {name}
            aria-label = {ariaLabel}
            aria-required = {required || undefined}
            aria-invalid = {hasError || undefined}
            aria-describedby = {errorMessage ? errorId : undefined}
            onChange = {handleChange}
            onFocus = {onFocus}
            onBlur = {handleBlur}
          />
          <span aria-hidden = 'true' style = {{ display: 'flex' }}>{icon}</span>
        </span>
        {label ? <Typography type = 'body1' style = {{ color: disabled ? theme.text.disabled : theme.text.primary }}>{label}</Typography> : ''}
      </label>
      {
        errorMessage ?
          <div id = {errorId}>
            <Typography type = 'caption' style = {{ color: theme.error.main, fontSize: 12 }}>{errorMessage}</Typography>
          </div>
          : ''
      }
    </div>
  );
};
