'use client';

import { useTheme } from '../contexts/themeContext.tsx';
import { Style } from '@esmalley/ts-utils';
import { Badge } from '../display/Badge.tsx';
import { getDisabledColor, getStateLayer } from '../_stateStyle.ts';

export type NavigationBarOption<T extends string | number = string | number> = {
  label: string;
  value: T;
  icon: React.JSX.Element;
  /** shown in place of icon while picked, usually the filled version of it */
  selectedIcon?: React.JSX.Element;
  /** a count on the corner of the icon, 0 hides it */
  badge?: number;
  disabled?: boolean;
};

/**
 * Three to five top level destinations along the bottom of the screen. It fills its parent, so the
 * caller decides where it sticks.
 */
export const NavigationBar = <T extends string | number>(
  {
    options,
    value,
    onChange,
    ariaLabel = 'Main',
    style = {},
  }:
  {
    options: NavigationBarOption<T>[];
    /** null when the current page is none of them */
    value: T | null | undefined;
    // stays out of inferring T, or a state setter would widen it. Picking the current one calls it
    // too, since that is how people get back to the top of a section
    onChange: (value: NoInfer<T>) => void;
    ariaLabel?: string;
    style?: React.CSSProperties;
  },
) => {
  const theme = useTheme();
  const { color } = theme;
  const { full } = Style.getShape();
  const opacity = Style.getStateOpacity();
  // from here the label sits beside the icon and the pill goes around both
  const wide = `@media (min-width: ${Style.getBreakpoints().medium}px)`;

  const barStyle: React.CSSProperties = {
    display: 'flex',
    justifyContent: 'center',
    width: '100%',
    boxSizing: 'border-box',
    backgroundColor: color.surfaceContainer,
    // the home indicator on a phone without a home button
    paddingBottom: 'env(safe-area-inset-bottom)',
    ...style,
  };

  const getButtonStyle = (picked: boolean, disabled: boolean) => {
    const pill = picked ? color.secondaryContainer : 'transparent';
    let textColor = picked ? color.secondary : color.onSurfaceVariant;
    let iconColor = picked ? color.onSecondaryContainer : color.onSurfaceVariant;

    if (disabled) {
      textColor = getDisabledColor(theme);
      iconColor = textColor;
    }

    const getPillState = (amount: number) => ({ backgroundImage: getStateLayer(amount) });

    return {
      button: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flex: '1 1 0',
        minWidth: 0,
        maxWidth: 168,
        height: 64,
        padding: 0,
        border: 'none',
        backgroundColor: 'transparent',
        color: textColor,
        cursor: disabled ? 'default' : 'pointer',
        '&:focus-visible': { outline: `3px solid ${color.secondary}`, outlineOffset: '-3px', borderRadius: 16 },
        ...(disabled ? {} : {
          '&:hover [data-pill]': getPillState(opacity.hover),
          '&:active [data-pill]': getPillState(opacity.pressed),
          [wide]: {
            '&:hover [data-pill], &:active [data-pill]': { backgroundImage: 'none' },
            '&:hover [data-wide-pill]': getPillState(opacity.hover),
            '&:active [data-wide-pill]': getPillState(opacity.pressed),
          },
        }),
      },
      content: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 4,
        minWidth: 0,
        maxWidth: '100%',
        [wide]: {
          flexDirection: 'row',
          gap: 8,
          height: 40,
          padding: '0px 16px',
          borderRadius: full,
          backgroundColor: pill,
        },
      },
      icon: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 56,
        height: 32,
        fontSize: 24,
        borderRadius: full,
        color: iconColor,
        backgroundColor: pill,
        transition: `background-color ${Style.getMotion().defaultEffects}`,
        [wide]: {
          width: 'auto',
          backgroundColor: 'transparent',
        },
      },
      label: {
        maxWidth: '100%',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
        fontSize: 12,
        lineHeight: '16px',
        fontWeight: 500,
        letterSpacing: '0.5px',
      },
    };
  };

  return (
    <nav aria-label = {ariaLabel} className = {Style.getStyleClassName(barStyle)}>
      {options.map((option) => {
        const picked = option.value === value;
        const styles = getButtonStyle(picked, Boolean(option.disabled));

        return (
          <button
            key = {option.value}
            type = 'button'
            className = {Style.getStyleClassName(styles.button)}
            disabled = {option.disabled}
            aria-current = {picked ? 'page' : undefined}
            onClick = {() => onChange(option.value)}
          >
            <span data-wide-pill = '' className = {Style.getStyleClassName(styles.content)}>
              <span data-pill = '' className = {Style.getStyleClassName(styles.icon)}>
                <Badge count = {option.badge}>
                  {(picked && option.selectedIcon) || option.icon}
                </Badge>
              </span>
              <span className = {Style.getStyleClassName(styles.label)}>{option.label}</span>
            </span>
          </button>
        );
      })}
    </nav>
  );
};
