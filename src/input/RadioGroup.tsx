'use client';

import { useTheme } from '../contexts/themeContext.tsx';
import { Typography } from '../text/Typography.tsx';
import { BaseInputProps, SelectOption, useBaseInputLogic } from './hooks/useInputLogic.ts';
import RadioButtonCheckedIcon from '@esmalley/react-material-icons/RadioButtonChecked';
import RadioButtonUncheckedIcon from '@esmalley/react-material-icons/RadioButtonUnchecked';
import { Style } from '@esmalley/ts-utils';
import { useId } from 'react';

export type RadioOption = SelectOption & {
  disabled?: boolean;
};

export interface RadioGroupProps extends Pick<
  BaseInputProps<string | number | null, HTMLDivElement>,
  'inputHandler' | 'label' | 'value' | 'defaultValue' | 'disabled' | 'error' | 'errorMessage' | 'showError' | 'required' | 'triggerValidation'
> {
  options: RadioOption[];
  onChange?: (value: string | number) => void;
  // Lay the options out side by side
  row?: boolean;
  name?: string;
  // Names the group for a screen reader when there is no visible label
  ariaLabel?: string;
  style?: React.CSSProperties;
}

// 0 is a perfectly good option, so only a missing value counts as empty
const isEmpty = (value: string | number | null | undefined) => value === undefined || value === null || value === '';

/**
 * Native radio buttons sharing a name, which is what makes the arrow keys move between them.
 */
export const RadioGroup: React.FC<RadioGroupProps> = ({
  options,
  label,
  onChange,
  row = false,
  disabled = false,
  required = false,
  showError = true,
  name,
  ariaLabel,
  style = {},
  ...inputProps
}) => {
  const theme = useTheme();
  const id = useId();
  const labelId = `${id}-label`;
  const errorId = `${id}-error`;

  const { value, hasError, displayedErrorMessage, handlers } = useBaseInputLogic<string | number | null, HTMLDivElement>(
    { ...inputProps, required },
    { isEmpty },
  );

  const activeColor = theme.mode === 'dark' ? theme.info.light : theme.info.dark;

  const handleSelect = (option: RadioOption) => {
    handlers.handleIsTouched(true);
    if (inputProps.value === undefined) {
      handlers.handleInternalValue(option.value);
    }
    if (onChange) {
      onChange(option.value);
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLDivElement>) => {
    // moving between two options is not leaving the group
    if (!e.currentTarget.contains(e.relatedTarget)) {
      handlers.handleIsTouched(true);
    }
  };

  const groupStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: row ? 'row' : 'column',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    columnGap: 24,
    ...style,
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
      borderRadius: '50%',
    },
  };

  const errorMessage = showError && hasError ? displayedErrorMessage : undefined;

  return (
    <div>
      {
        label ?
          <div id = {labelId}>
            <Typography type = 'caption' style = {{ color: hasError ? theme.error.main : theme.text.secondary }}>{label}</Typography>
          </div>
          : ''
      }
      <div
        role = 'radiogroup'
        aria-label = {ariaLabel}
        aria-labelledby = {label && !ariaLabel ? labelId : undefined}
        aria-required = {required || undefined}
        aria-invalid = {hasError || undefined}
        aria-disabled = {disabled || undefined}
        aria-describedby = {errorMessage ? errorId : undefined}
        className = {Style.getStyleClassName(groupStyle)}
        onBlur = {handleBlur}
      >
        {options.map((option) => {
          const isSelected = option.value === value;
          const isDisabled = disabled || Boolean(option.disabled);

          let iconColor = isSelected ? activeColor : theme.text.secondary;
          if (hasError) {
            iconColor = theme.error.main;
          }
          if (isDisabled) {
            iconColor = theme.text.disabled;
          }

          const Icon = isSelected ? RadioButtonCheckedIcon : RadioButtonUncheckedIcon;

          return (
            <label
              key = {option.value}
              style = {{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '4px 0px', cursor: isDisabled ? 'not-allowed' : 'pointer' }}
            >
              <span style = {{ position: 'relative', display: 'inline-flex', flexShrink: 0, color: iconColor }}>
                <input
                  type = 'radio'
                  className = {Style.getStyleClassName(inputStyle)}
                  name = {name || id}
                  value = {option.value}
                  checked = {isSelected}
                  disabled = {isDisabled}
                  onChange = {() => handleSelect(option)}
                />
                <span aria-hidden = 'true' style = {{ display: 'flex' }}><Icon style = {{ fontSize: 24 }} /></span>
              </span>
              <Typography type = 'body1' style = {{ color: isDisabled ? theme.text.disabled : theme.text.primary }}>{option.label}</Typography>
            </label>
          );
        })}
      </div>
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
