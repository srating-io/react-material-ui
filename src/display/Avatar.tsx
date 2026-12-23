'use client';

import { useTheme } from '../contexts/themeContext.tsx';
import PersonIcon from '@esmalley/react-material-icons/Person';
import { Color, Style } from '@esmalley/ts-utils';
import { useEffect, useRef, useState } from 'react';

const getInitials = (name: string): string => {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const picked = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  // spread, so a name that starts with an emoji is not cut in half
  return picked.map((word) => [...word][0].toUpperCase()).join('');
};

/**
 * A picture of someone or something. Without one, or when it fails to load, it shows their initials.
 */
export const Avatar = (
  {
    src,
    name = '',
    size = 40,
    square = false,
    color,
    icon,
    style = {},
  }:
  {
    src?: string | null;
    /** gives the initials, and the text a screen reader says */
    name?: string;
    size?: number;
    square?: boolean;
    /** background behind the initials */
    color?: string;
    /** shown when there is no picture and no name */
    icon?: React.JSX.Element;
    style?: React.CSSProperties;
  },
) => {
  const theme = useTheme();
  const imageRef = useRef<HTMLImageElement | null>(null);
  // the src rather than a flag, so a new one gets its own try
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  // a server rendered image can fail before react is there to hear about it
  useEffect(() => {
    const image = imageRef.current;
    if (src && image?.complete && image.naturalWidth === 0) {
      setFailedSrc(src);
    }
  }, [src]);

  const backgroundColor = color || (theme.mode === 'dark' ? theme.grey[700] : theme.grey[400]);

  const avatarStyle: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    width: size,
    height: size,
    borderRadius: square ? 4 : '50%',
    overflow: 'hidden',
    backgroundColor,
    color: Color.getTextColor(theme.text.primary, backgroundColor),
    fontSize: Math.round(size * 0.4),
    fontWeight: 500,
    lineHeight: 1,
    userSelect: 'none',
    ...style,
  };

  if (src && src !== failedSrc) {
    return (
      <img
        ref = {imageRef}
        src = {src}
        alt = {name}
        width = {size}
        height = {size}
        className = {Style.getStyleClassName({ ...avatarStyle, objectFit: 'cover', backgroundColor: 'transparent' })}
        onError = {() => setFailedSrc(src)}
      />
    );
  }

  return (
    <span className = {Style.getStyleClassName(avatarStyle)} role = {name ? 'img' : undefined} aria-label = {name || undefined}>
      {getInitials(name) || icon || <PersonIcon style = {{ fontSize: Math.round(size * 0.65) }} />}
    </span>
  );
};
