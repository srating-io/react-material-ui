'use client';

import { useTheme } from '../contexts/themeContext.tsx';
import { Color, Style } from '@esmalley/ts-utils';

export type ToggleOption<T extends string | number = string | number> = {
  label: string;
  value: T;
  icon?: React.JSX.Element;
  disabled?: boolean;
};

type ToggleGroupBaseProps<T extends string | number> = {
  options: ToggleOption<T>[];
  /** show only the icons, the labels are still read out. An option without an icon keeps its label */
  iconOnly?: boolean;
  /** stretch across the container, every button the same width */
  fullWidth?: boolean;
  disabled?: boolean;
  ariaLabel?: string;
  style?: React.CSSProperties;
  buttonStyle?: React.CSSProperties;
};

// onChange stays out of inferring T, or a state setter would widen it
export type ToggleGroupProps<T extends string | number> = ToggleGroupBaseProps<T> & (
  | { multiple?: false; value: T | null | undefined; onChange: (value: NoInfer<T>) => void }
  | { multiple: true; value: T[]; onChange: (value: NoInfer<T>[]) => void }
);

/**
 * Joined buttons that switch between a few options. One is always picked, unless multiple is set.
 */
export const ToggleGroup = <T extends string | number>(props: ToggleGroupProps<T>) => {
  const {
    options,
    iconOnly = false,
    fullWidth = false,
    disabled = false,
    ariaLabel,
    style = {},
    buttonStyle = {},
  } = props;
  const theme = useTheme();

  const isPicked = (value: T) => (props.multiple ? props.value.includes(value) : props.value === value);

  const handleClick = (value: T) => {
    if (props.multiple) {
      // in the order of the options, not of the clicks
      props.onChange(options.map((option) => option.value).filter((v) => (v === value ? !isPicked(v) : isPicked(v))));
    } else if (!isPicked(value)) {
      props.onChange(value);
    }
  };

  const borderColor = theme.mode === 'dark' ? theme.grey[700] : theme.grey[400];

  const groupStyle: React.CSSProperties = {
    boxSizing: 'border-box',
    display: fullWidth ? 'flex' : 'inline-flex',
    maxWidth: '100%',
    border: `1px solid ${borderColor}`,
    borderRadius: 4,
    ...style,
  };

  const getButtonStyle = (index: number, picked: boolean, blocked: boolean, labelHidden: boolean) => {
    // the group cannot hide its overflow, that would cut the focus ring off
    const left = index === 0 ? 3 : 0;
    const right = index === options.length - 1 ? 3 : 0;

    return {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      flex: fullWidth ? '1 1 0' : '0 1 auto',
      minWidth: 0,
      minHeight: 34,
      padding: labelHidden ? '4px 10px' : '4px 14px',
      border: 'none',
      borderLeft: index === 0 ? 'none' : `1px solid ${borderColor}`,
      borderRadius: `${left}px ${right}px ${right}px ${left}px`,
      // a tint, so the text keeps its contrast in both themes
      backgroundColor: picked ? Color.alphaColor(theme.info.main, 0.35) : 'transparent',
      color: blocked && !picked ? theme.text.disabled : theme.text.primary,
      fontFamily: 'inherit',
      fontSize: '0.875rem',
      fontWeight: 500,
      opacity: blocked ? 0.6 : 1,
      cursor: blocked ? 'not-allowed' : 'pointer',
      transition: 'background-color 150ms cubic-bezier(0.4, 0, 0.2, 1) 0ms',
      ...(picked || blocked ? {} : { '&:hover': { backgroundColor: theme.action.hover } }),
      '&:focus-visible': { outline: `2px solid ${theme.info.light}`, outlineOffset: 1, zIndex: 1 },
      ...buttonStyle,
    };
  };

  return (
    <div className = {Style.getStyleClassName(groupStyle)} role = 'group' aria-label = {ariaLabel}>
      {options.map((option, index) => {
        const picked = isPicked(option.value);
        const blocked = disabled || Boolean(option.disabled);
        // without an icon there would be nothing left to see
        const labelHidden = iconOnly && Boolean(option.icon);

        return (
          <button
            key = {option.value}
            type = 'button'
            className = {Style.getStyleClassName(getButtonStyle(index, picked, blocked, labelHidden))}
            disabled = {blocked}
            aria-pressed = {picked}
            aria-label = {labelHidden ? option.label : undefined}
            title = {labelHidden ? option.label : undefined}
            onClick = {() => handleClick(option.value)}
          >
            {option.icon}
            {labelHidden ? '' : <span style = {{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{option.label}</span>}
          </button>
        );
      })}
    </div>
  );
};
