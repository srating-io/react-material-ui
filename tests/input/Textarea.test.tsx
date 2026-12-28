import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '../test-utils.tsx';
import { Textarea } from '../../src/input/Textarea.tsx';

describe('Textarea', () => {
  it('floats its label to the same place however tall it is', () => {
    render(<><Textarea placeholder = 'Short' value = 'a' /><Textarea placeholder = 'Tall' value = 'a' style = {{ height: 200 }} /></>);
    const getLift = (label: string) => getComputedStyle(screen.getByText(label)).transform;
    expect(getLift('Tall')).toBe(getLift('Short'));
  });
});
