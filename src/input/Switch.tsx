/* eslint-disable no-nested-ternary */

'use client';

import { useTheme } from '../contexts/themeContext.tsx';
import { Typography } from '../text/Typography.tsx'; // Adjust path if needed
import { useState } from 'react';
import { Style } from '@esmalley/ts-utils';

export interface SwitchProps {
  // Label to display next to the switch
  label?: string;
  // Controlled state
  value?: boolean;
  // Uncontrolled initial state
  defaultChecked?: boolean;
  // Callback when changed
  onChange?: (value: boolean) => void;
  // Disable interaction
  disabled?: boolean;
  // Custom styles for the container
  style?: React.CSSProperties;
  // Label placement
  labelPlacement?: 'start' | 'end';
  // Names the switch for a screen reader when there is no visible label
  ariaLabel?: string;
}

export const Switch: React.FC<SwitchProps> = ({
  label,
  value: valueProp,
  defaultChecked,
  onChange,
  disabled = false,
  style = {},
  labelPlacement = 'start',
  ariaLabel,
}) => {
  const theme = useTheme();

  // --- State Management (Controlled vs Uncontrolled) ---
  const [internalChecked, setInternalChecked] = useState(defaultChecked || false);
  const isChecked = valueProp !== undefined ? valueProp : internalChecked;

  // --- Handlers ---
  const handleToggle = () => {
    if (disabled) return;

    const newValue = !isChecked;

    // Update internal state if uncontrolled
    if (valueProp === undefined) {
      setInternalChecked(newValue);
    }

    // Trigger callback
    if (onChange) {
      onChange(newValue);
    }
  };

  // --- Styling ---

  const { color } = theme;
  const { fastSpatial, defaultEffects } = Style.getMotion();

  // 1. The Track (The background pill)
  const trackWidth = 52;
  const trackHeight = 32;
  const border = 2;

  // 2. The Thumb (The moving circle), it grows when on and a little more while pressed
  const thumbSize = isChecked ? 24 : 16;
  const pressedSize = 28;

  // from the inside of the border, so the thumb stays centered on the same point at every size
  const getThumbBox = (size: number): React.CSSProperties => {
    const center = isChecked ? trackWidth - trackHeight / 2 : trackHeight / 2;
    return {
      width: size,
      height: size,
      top: trackHeight / 2 - border - size / 2,
      left: center - border - size / 2,
    };
  };

  // the 40px halo around the thumb
  const getHalo = (amount: number) => `0 0 0 ${(40 - thumbSize) / 2}px color-mix(in srgb, ${isChecked ? color.primary : color.onSurface} ${amount * 100}%, transparent)`;
  const { hover, disabled: disabledOpacity } = Style.getStateOpacity();

  const trackStyle = {
    boxSizing: 'border-box',
    width: trackWidth,
    height: trackHeight,
    backgroundColor: isChecked ? color.primary : color.surfaceContainerHighest,
    border: `${border}px solid ${isChecked ? color.primary : color.outline}`,
    borderRadius: Style.getShape().full,
    position: 'relative',
    cursor: disabled ? 'not-allowed' : 'pointer',
    transition: `background-color ${defaultEffects}, border-color ${defaultEffects}`,
    opacity: disabled ? disabledOpacity : 1,
    flexShrink: 0, // Prevent squishing if in a flex container
    '&:focus-visible': {
      outline: `3px solid ${color.secondary}`,
      outlineOffset: '2px',
    },
    ...(disabled ? {} : {
      '&:hover > div': { boxShadow: getHalo(hover) },
      '&:active > div': { ...getThumbBox(pressedSize), boxShadow: 'none' },
    }),
  };

  const thumbStyle: React.CSSProperties = {
    ...getThumbBox(thumbSize),
    backgroundColor: isChecked ? color.onPrimary : color.outline,
    borderRadius: '50%',
    position: 'absolute',
    transition: ['left', 'top', 'width', 'height'].map((property) => `${property} ${fastSpatial}`).join(', '),
  };

  // 3. Container (Holds Label + Switch)
  const containerStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    flexDirection: labelPlacement === 'start' ? 'row' : 'row-reverse',
    justifyContent: labelPlacement === 'start' ? 'space-between' : 'flex-end',
    width: '100%',
    padding: '8px 0',
    ...style, // Allow overrides
  };


  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault(); // Prevent scrolling when pressing Space
      // holding the key down would flip it back and forth
      if (!e.repeat) {
        handleToggle();
      }
    }
  };

  return (
    <div className={Style.getStyleClassName(containerStyle)} onClick={handleToggle}>
      {label && (
        <Typography
          type="body1"
          style={{
            color: disabled ? theme.text.disabled : theme.text.primary,
            cursor: disabled ? 'not-allowed' : 'pointer',
            userSelect: 'none', // Prevent text highlighting on rapid clicks
          }}
        >
          {label}
        </Typography>
      )}
      {/* The Switch Graphic */}
      <div
        className={Style.getStyleClassName(trackStyle)}
        role = 'switch'
        aria-checked = {isChecked}
        aria-disabled = {disabled}
        aria-label = {ariaLabel || label}
        tabIndex={disabled ? -1 : 0}
        onKeyDown={handleKeyDown}
      >
        <div className={Style.getStyleClassName(thumbStyle)} />
      </div>
    </div>
  );
};

