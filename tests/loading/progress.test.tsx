import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '../test-utils.tsx';
import { LinearProgress } from '../../src/loading/LinearProgress.tsx';
import { CircularProgress } from '../../src/loading/CircularProgress.tsx';

describe.each([['LinearProgress', LinearProgress], ['CircularProgress', CircularProgress]])('%s', (_name, Progress) => {
  it('announces a clamped value only when determinate', () => {
    const { rerender } = render(<Progress />);
    expect(screen.getByRole('progressbar', { name: 'Loading' }).hasAttribute('aria-valuenow')).toBe(false);

    rerender(<Progress type = 'determinate' value = {140} ariaLabel = 'Uploading' />);
    expect(screen.getByRole('progressbar', { name: 'Uploading' }).getAttribute('aria-valuenow')).toBe('100');
  });
});
