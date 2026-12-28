import React from 'react';
import { describe, it, expect } from 'vitest';
import { render } from '../test-utils.tsx';
import { useTheme } from '../../src/contexts/themeContext.tsx';

describe('useTheme', () => {
  it('shares one theme per mode', () => {
    const seen: ReturnType<typeof useTheme>[] = [];
    const Probe = () => { seen.push(useTheme()); return null; };
    render(<><Probe /><Probe /></>, { theme: 'light' });
    render(<Probe />, { theme: 'dark' });
    expect(seen[0]).toBe(seen[1]);
    expect(seen.map((theme) => theme.mode)).toEqual(['light', 'light', 'dark']);
  });
});
