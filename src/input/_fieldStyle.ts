import { Style, ThemeType } from '@esmalley/ts-utils';
import { getStateLayer } from '../_stateStyle.ts';

export const FIELD_HEIGHT = 48;

type FieldStyle = React.CSSProperties & {
  '&:hover'?: React.CSSProperties;
  '&:focus-visible'?: React.CSSProperties;
};

/**
 * The look shared by TextInput, Textarea, Select and MultiSelect.
 */
export const getFieldStyle = (
  {
    theme,
    variant,
    style,
    paddingLeft,
    hasError,
    isFocused,
    isHovered,
    isLabelActive,
    hasFloatingLabel,
    disabled,
  }:
  {
    theme: ThemeType;
    variant: 'standard' | 'outlined' | 'filled';
    /** the caller's own style, its height and background decide where the label goes */
    style: React.CSSProperties;
    paddingLeft: number;
    hasError: boolean;
    isFocused: boolean;
    isHovered: boolean;
    isLabelActive: boolean;
    hasFloatingLabel: boolean;
    disabled: boolean;
  },
) => {
  const { color } = theme;
  const isOutlined = variant === 'outlined';

  let lineColor = isOutlined ? color.outline : color.onSurfaceVariant;
  let labelColor = color.onSurfaceVariant;

  if (hasError) {
    lineColor = color.error;
    labelColor = color.error;
  } else if (isFocused) {
    lineColor = color.primary;
    labelColor = color.primary;
  } else if (isHovered) {
    lineColor = color.onSurface;
  }

  const radius = Style.getShape().extraSmall;

  const boxStyle: FieldStyle = {
    width: '100%',
    height: FIELD_HEIGHT,
    boxSizing: 'border-box',
    color: disabled ? theme.text.disabled : color.onSurface,
    caretColor: hasError ? color.error : color.primary,
    outline: 'none',
    transition: `border-color ${Style.getMotion().fastEffects}`,
    backgroundColor: 'transparent',
    border: 'none',
    borderRadius: 0,
    fontSize: '1rem',
    paddingLeft,
    paddingTop: 0,
  };

  // the focused line is 2px, the second one is a shadow so the text does not move
  if (isOutlined) {
    boxStyle.border = `1px solid ${lineColor}`;
    boxStyle.borderRadius = radius;
    boxStyle.boxShadow = isFocused ? `inset 0 0 0 1px ${lineColor}` : 'none';
  } else {
    boxStyle.borderBottom = `1px solid ${lineColor}`;
    boxStyle.boxShadow = isFocused ? `inset 0 -1px 0 ${lineColor}` : 'none';
  }

  if (variant === 'filled') {
    boxStyle.backgroundColor = color.surfaceContainerHighest;
    boxStyle.borderRadius = `${radius}px ${radius}px 0 0`;
    if (!disabled) {
      boxStyle['&:hover'] = { backgroundImage: getStateLayer(Style.getStateOpacity().hover) };
    }
  }

  // outlined puts the label on the border, the other two make room for it above the text
  if (hasFloatingLabel && !isOutlined) {
    boxStyle.paddingTop = variant === 'filled' ? 16 : 12;
  }

  // the label rests centered, 20px tall, and shrinks to 15px
  const middle = (typeof style.height === 'number' ? style.height : FIELD_HEIGHT) / 2;
  let lift = 2.5 - middle;
  if (variant === 'filled') {
    lift = 15 - middle;
  } else if (variant === 'standard') {
    lift = 10 - middle;
  }

  const labelPadding = isOutlined ? 4 : 0;
  const labelStyle: React.CSSProperties = {
    position: 'absolute',
    pointerEvents: 'none', // it sits over the field, so a click on the words has to reach it
    boxSizing: 'border-box',
    maxWidth: `calc(100% - ${paddingLeft + 16}px)`,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    color: labelColor,
    fontSize: '1rem',
    lineHeight: '20px',
    padding: `0px ${labelPadding}px`,
    margin: `0px 0px 0px ${paddingLeft - labelPadding}px`,
    transition: `transform ${Style.getMotion().fastSpatial}`,
    transformOrigin: 'top left',
    transform: isLabelActive ? `translate(0, ${lift}px) scale(0.75)` : 'translate(0, 0) scale(1)',
  };

  if (isLabelActive && isOutlined) {
    // hides the border behind the words
    labelStyle.backgroundColor = style.backgroundColor || (style as Record<string, string>)['background-color'] || theme.background.main;
  }

  return { boxStyle, labelStyle, labelColor };
};
