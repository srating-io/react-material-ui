import { Color, Style, ThemeType } from '@esmalley/ts-utils';

const opacity = Style.getStateOpacity();

// an image, so it sits over whatever backgroundColor a caller passed, in whatever text color
export const getStateLayer = (amount: number): string => {
  const color = `color-mix(in srgb, currentColor ${Math.round(amount * 100)}%, transparent)`;
  return `linear-gradient(${color}, ${color})`;
};

/**
 * Hover, focus and press for anything clickable. `inset` draws the focus ring inside, for a control
 * whose parent hides its overflow.
 */
export const getStateStyle = (theme: ThemeType, inset = false) => ({
  '&:hover': { backgroundImage: getStateLayer(opacity.hover) },
  '&:focus-visible': {
    backgroundImage: getStateLayer(opacity.focus),
    outline: `3px solid ${theme.color.secondary}`,
    outlineOffset: inset ? '-3px' : '2px',
  },
  '&:active': { backgroundImage: getStateLayer(opacity.pressed) },
});

export const getDisabledColor = (theme: ThemeType): string => Color.alphaColor(theme.color.onSurface, opacity.disabled);

export const getDisabledFill = (theme: ThemeType): string => Color.alphaColor(theme.color.onSurface, opacity.disabledContainer);
