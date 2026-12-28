'use client';

import React, { createContext, useContext, ReactNode } from 'react';

import { Theme } from '@esmalley/ts-utils';


export type Themes = 'dark' | 'light';

// Create the context
const ThemeContext = createContext<Themes>('dark');

// Create a provider component
interface ThemeProviderProps {
  theme: Themes;
  children: ReactNode;
}


const ThemeProvider: React.FC<ThemeProviderProps> = ({ theme, children }) => {
  return (
    <ThemeContext.Provider value={theme}>
      {children}
    </ThemeContext.Provider>
  );
};

// every component asks for it on every render, so each mode is built once and shared: do not mutate it
const themes: Partial<Record<string, ReturnType<Theme['getTheme']>>> = {};

// Create a custom hook for using the context
const useTheme = (): ReturnType<Theme['getTheme']> => {
  const mode = useContext(ThemeContext);
  if (!mode) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }

  themes[mode] ??= new Theme(mode).getTheme();
  return themes[mode];
};


export { ThemeProvider, useTheme };
