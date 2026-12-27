'use client';

import { useTheme } from '../contexts/themeContext.tsx';
import { Objector, Style } from '@esmalley/ts-utils';


export const Divider = (
  {
    style = {},
  }:
  {
    style?: Record<string, unknown>;
  },
) => {
  const theme = useTheme();

  const hrStyle = { margin: 0, borderWidth: 0, borderStyle: 'solid', borderColor: theme.color.outlineVariant, borderBottomWidth: 'thin' };

  Objector.extender(hrStyle, style);

  return <hr className = {Style.getStyleClassName(hrStyle)} />;
};

