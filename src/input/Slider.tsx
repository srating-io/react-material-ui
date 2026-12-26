'use client';

import { useTheme } from '../contexts/themeContext.tsx';
import { Typography } from '../text/Typography.tsx';
import { Color, Style } from '@esmalley/ts-utils';
import { useEffect, useRef, useState } from 'react';

export type SliderValue = number | [number, number];

// what the callbacks get: value={5} would otherwise infer the literal 5, and a setter would not fit
type Widen<T extends SliderValue> = T extends number ? number : [number, number];

export interface SliderProps<T extends SliderValue> {
  // A pair makes it a range with two handles
  value?: T;
  defaultValue?: T;
  onChange?: (value: Widen<T>) => void;
  // Fires once when a drag or key press settles, for work too slow to run on every step
  onChangeEnd?: (value: Widen<T>) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
  // Show the current value beside the label
  showValue?: boolean;
  formatValue?: (value: number) => string;
  disabled?: boolean;
  color?: string;
  name?: string;
  ariaLabel?: string;
  style?: React.CSSProperties;
}

const THUMB = 20;
const TRACK = 4;

/**
 * Native range inputs over a drawn track. A range is two of them stacked, which is what gives each
 * handle its own keyboard and touch support without any drag code.
 */
export const Slider = <T extends SliderValue = number>({
  value: valueProp,
  defaultValue,
  onChange,
  onChangeEnd,
  min = 0,
  max = 100,
  step = 1,
  label,
  showValue = false,
  formatValue = String,
  disabled = false,
  color,
  name,
  ariaLabel,
  style = {},
}: SliderProps<T>) => {
  const theme = useTheme();
  const [internalValue, setInternalValue] = useState<SliderValue>(defaultValue ?? min);

  const value: SliderValue = valueProp ?? internalValue;
  const isRange = Array.isArray(value);
  const values = Array.isArray(value) ? value : [value];

  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

  // the handles stop at each other instead of crossing
  const getNext = (index: number, raw: number): SliderValue => {
    if (!isRange) {
      return raw;
    }
    return index === 0 ? [Math.min(raw, values[1]), values[1]] : [values[0], Math.max(raw, values[0])];
  };

  const handleChange = (index: number, raw: number) => {
    const next = getNext(index, raw);
    if (valueProp === undefined) {
      setInternalValue(next);
    }
    if (onChange) {
      onChange(next as Widen<T>);
    }
  };

  const handleChangeEnd = useRef<(index: number, raw: number) => void>(() => {});
  useEffect(() => {
    handleChangeEnd.current = (index, raw) => {
      if (onChangeEnd) {
        onChangeEnd(getNext(index, raw) as Widen<T>);
      }
    };
  });

  // react's onChange is the native input event, and the native change event is the one that settles
  useEffect(() => {
    const removers = inputsRef.current.map((node, index) => {
      const listener = () => handleChangeEnd.current(index, Number(node?.value));
      node?.addEventListener('change', listener);
      return () => node?.removeEventListener('change', listener);
    });

    return () => removers.forEach((remove) => remove());
  }, [isRange]);

  const activeColor = disabled ? theme.grey[500] : (color || theme.info.main);

  const getRatio = (val: number) => (max > min ? Math.max(0, Math.min(1, (val - min) / (max - min))) : 0);

  // a handle stops half its width short of each end, so the fill has to follow the same inset
  const getOffset = (ratio: number) => `calc(${THUMB / 2}px + ${ratio} * (100% - ${THUMB}px))`;

  const start = isRange ? getRatio(values[0]) : 0;
  const end = getRatio(values[values.length - 1]);

  const containerStyle: React.CSSProperties = {
    width: '100%',
    opacity: disabled ? 0.6 : 1,
    ...style,
  };

  const trackStyle: React.CSSProperties = {
    position: 'absolute',
    top: '50%',
    left: 0,
    right: 0,
    height: TRACK,
    marginTop: -TRACK / 2,
    borderRadius: TRACK / 2,
    backgroundColor: Color.alphaColor(activeColor, 0.3),
    pointerEvents: 'none',
  };

  const thumbStyle = {
    appearance: 'none',
    boxSizing: 'border-box',
    width: THUMB,
    height: THUMB,
    border: 'none',
    borderRadius: '50%',
    backgroundColor: activeColor,
    boxShadow: Style.getShadow(1),
    cursor: disabled ? 'not-allowed' : 'grab',
    // a range switches its inputs off so the lower one can be reached, which leaves only the handles
    pointerEvents: 'auto',
  };

  const inputStyle = {
    appearance: 'none',
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    margin: 0,
    padding: 0,
    outline: 'none',
    backgroundColor: 'transparent',
    cursor: disabled ? 'not-allowed' : 'pointer',
    pointerEvents: isRange ? 'none' : 'auto',
    '&::-webkit-slider-thumb': thumbStyle,
    '&::-moz-range-thumb': thumbStyle,
    '&:focus-visible::-webkit-slider-thumb': { boxShadow: `0 0 0 6px ${Color.alphaColor(activeColor, 0.35)}` },
    '&:focus-visible::-moz-range-thumb': { boxShadow: `0 0 0 6px ${Color.alphaColor(activeColor, 0.35)}` },
  };

  const names = isRange ? ['minimum', 'maximum'] : [''];
  const accessibleName = ariaLabel || label;

  return (
    <div className = {Style.getStyleClassName(containerStyle)} role = {isRange ? 'group' : undefined} aria-label = {isRange ? accessibleName : undefined}>
      {
        label || showValue ?
          <div style = {{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography type = 'caption' style = {{ color: theme.text.secondary }}>{label}</Typography>
            {showValue ? <Typography type = 'caption' style = {{ color: theme.text.primary }}>{values.map(formatValue).join(' - ')}</Typography> : ''}
          </div>
          : ''
      }
      <div style = {{ position: 'relative', height: 32 }}>
        <div className = {Style.getStyleClassName(trackStyle)} />
        {/* inline, because a class per position would add a css rule for every step of a drag */}
        <div
          className = {Style.getStyleClassName({ ...trackStyle, backgroundColor: activeColor, right: 'auto' })}
          style = {{ left: isRange ? getOffset(start) : 0, width: isRange ? `calc(${end - start} * (100% - ${THUMB}px))` : getOffset(end) }}
        />
        {values.map((val, index) => (
          <input
            key = {names[index]}
            ref = {(node) => {
              inputsRef.current[index] = node;
            }}
            type = 'range'
            className = {Style.getStyleClassName(inputStyle)}
            // both handles at the top end would leave the upper one covering the only way back down
            style = {{ zIndex: isRange && index === 0 && start > 0.5 ? 1 : undefined }}
            min = {min}
            max = {max}
            step = {step}
            value = {val}
            name = {name}
            disabled = {disabled}
            aria-label = {[accessibleName, names[index]].filter(Boolean).join(' ') || undefined}
            aria-valuetext = {formatValue(val)}
            onChange = {(e) => handleChange(index, Number(e.target.value))}
          />
        ))}
      </div>
    </div>
  );
};
