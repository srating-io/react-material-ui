'use client';

import { useTheme } from '../contexts/themeContext.tsx';
import { Typography } from '../text/Typography.tsx';
import { Objector, Style } from '@esmalley/ts-utils';
import { TextareaProps, useTextInputLogic } from './hooks/useInputLogic.ts';
import { useState } from 'react';
import { FIELD_HEIGHT, getFieldStyle } from './_fieldStyle.ts';
import { IconButton } from '../buttons/IconButton.tsx';
import CancelIcon from '@esmalley/react-material-icons/Cancel';


export const Textarea: React.FC<TextareaProps> = (props) => {
  const {
    inputHandler,
    ref = null,
    style = {},
    placeholderStyle = {},
    clearIconStyle = {},
    placeholder,
    label,
    variant = 'outlined',
    disabled = false,
    rows = 4,
    formatter = 'text',
    error: externalError = false,
    errorMessage: externalErrorMessage,
    showError = true,
    required = false,
    maxLength, // Native prop pulled out for clarity
    onFocus,
    onBlur,
    onChange,
    value: valueProp,
    triggerValidation = false,
    min = null,
    max = null,
    icon = null,
    rightIcon = null,
    clear = false,
    transformPlaceholder = true,
    // reset = false,
    ...domProps
  } = props;

  const theme = useTheme();

  const [isHovered, setIsHovered] = useState(false);
  // Use the shared logic
  const { value, isFocused, hasError, displayedErrorMessage, handlers } = useTextInputLogic(props);

  const hidePlaceholder = !transformPlaceholder && (value || isFocused);

  let paddingLeft = (icon ? 40 : 16);
  const iconLeft = icon ? 8 : 0;

  if (variant === 'standard' && !icon) {
    paddingLeft = 0;
  }

  const isLabelActive = isFocused || (
    value !== undefined && value !== ''
  );

  const { boxStyle, labelStyle, labelColor } = getFieldStyle({
    theme,
    variant,
    // its label rests on the first line, however tall the box is
    style: { ...style, height: FIELD_HEIGHT },
    paddingLeft,
    hasError,
    isFocused,
    isHovered,
    isLabelActive,
    hasFloatingLabel: Boolean(placeholder) && transformPlaceholder,
    disabled,
  });

  const inputStyle: React.CSSProperties = {
    ...boxStyle,
    // it sizes by its rows, down to one line
    height: 'auto',
    minHeight: FIELD_HEIGHT,
    resize: 'vertical',
    paddingTop: (boxStyle.paddingTop as number) + (variant === 'outlined' ? 14 : 10),
    paddingRight: paddingLeft + (clear || rightIcon ? 24 : 0),
  };

  Objector.extender(inputStyle, style);

  // const height = +(inputStyle.height?.toString().replace('px', '') || 0) || 0;

  const containerStyle: React.CSSProperties = {
    position: 'relative',
    width: '100%',
    lineHeight: 'initial',
  };

  // the label rests on the first line
  Objector.extender(labelStyle, { top: 14 }, placeholderStyle);

  const errorTextStyle: React.CSSProperties = {
    color: theme.color.error,
    marginTop: '4px',
    marginLeft: variant === 'standard' ? '0px' : '4px',
    fontSize: '12px',
    minHeight: '20px', // Prevents layout jumping if you want consistent spacing
  };

  const iconStyle = {
    position: 'absolute',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    left: iconLeft,
    color: labelColor,
    pointerEvents: 'none',
  };

  const rightIconStyle: Record<string, unknown> = {
    position: 'absolute',
    top: '50%',
    transform: 'translateY(-50%)',
    color: labelColor,
    pointerEvents: 'none', // Allow clicking through the icon
    right: variant === 'standard' ? 0 : 12,
  };

  let placeholderElement: React.JSX.Element | null = <Typography type = 'caption' className = {Style.getStyleClassName(labelStyle)}>{placeholder}</Typography>;

  if (hidePlaceholder) {
    placeholderElement = null;
  }

  const clearStyle = {
    color: theme.color.onSurfaceVariant,
    fontSize: 20,
  };

  Objector.extender(clearStyle, clearIconStyle);

  return (
    <div className={Style.getStyleClassName(containerStyle)}>
      {label ? <Typography type='caption' style={{ color: labelColor, marginBottom: 5 }}>{label}</Typography> : ''}
      <div style={{ position: 'relative', width: '100%', display: 'flex', alignItems: 'center' }}>
        {icon ? <div className = {Style.getStyleClassName(iconStyle)}>{icon}</div> : ''}
        {placeholderElement}
        <textarea
          ref = {ref}
          className={Style.getStyleClassName(inputStyle)}
          value={value !== undefined && value !== null ? value : ''}
          disabled = {disabled}
          rows={rows}
          name = {domProps.name}
          // maxLength={maxLength} use internval validation
          onChange={handlers.handleChange}
          onFocus={handlers.handleFocus}
          onBlur={handlers.handleBlur}
          onMouseEnter={() => {
            if (disabled) return;
            setIsHovered(true);
          }}
          onMouseLeave={() => {
            if (disabled) return;
            setIsHovered(false);
          }}
          {...domProps}
        />
        {
          (!clear || (clear && !value)) && rightIcon ?
            <div style={rightIconStyle}>
              {rightIcon}
            </div>
            : ''
        }
        {
        clear && value ?
          <div style = {{ position: 'absolute', height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', right: 0, top: 0 }}>
            <IconButton icon = {<CancelIcon style = {clearStyle} />} value = 'clear' onClick={() => {
              // Create a synthetic-like object to match React.ChangeEvent structure
              const syntheticEvent = {
                target: { value: '' },
                currentTarget: { value: '' },
              } as unknown as React.ChangeEvent<HTMLInputElement>;

              handlers.handleChange(syntheticEvent);
            }} />
          </div> : ''
        }
      </div>
      {showError && <div style={{ height: 20, marginTop: 4 }}>
        {displayedErrorMessage && (
          <Typography type='caption' style={errorTextStyle}>
            {displayedErrorMessage}
          </Typography>
        )}
      </div>}
    </div>
  );
};

