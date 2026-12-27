import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '../test-utils.tsx';
import { Typography } from '../../src/text/Typography.tsx';

describe('Typography', () => {
  it('renders the material 3 scale in the right element', () => {
    render(<><Typography type = 'headlineSmall'>Title</Typography><Typography type = 'labelLarge'>Label</Typography></>);
    expect(screen.getByText('Title').tagName).toBe('H2');
    expect(getComputedStyle(screen.getByText('Title')).fontSize).toBe('24px');
    expect(screen.getByText('Label').tagName).toBe('SPAN');
    expect(getComputedStyle(screen.getByText('Label')).fontWeight).toBe('500');
  });

  it('keeps the older types as they were', () => {
    render(<Typography type = 'h6'>Old</Typography>);
    expect(screen.getByText('Old').tagName).toBe('H6');
    expect(getComputedStyle(screen.getByText('Old')).fontSize).toBe('20px');
  });
});
