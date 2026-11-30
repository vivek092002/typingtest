import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Word } from './Word';

describe('Word', () => {
  it('marks matching and incorrect typed characters distinctly', () => {
    render(<Word word="cat" typed="cxt" isActive blindMode={false} isPast={false} />);

    expect(screen.getByText('c')).toHaveClass('text-[var(--text-color)]');
    expect(screen.getByText('a')).toHaveClass('text-[var(--error-color)]');
  });

  it('hides typing-error styling in blind mode', () => {
    render(<Word word="cat" typed="x" isActive={false} isPast blindMode />);

    expect(screen.getByText('c')).toHaveClass('text-[var(--text-color)]');
    expect(screen.getByText('c').parentElement).not.toHaveClass(
      'underline',
      'decoration-[var(--error-color)]'
    );
  });
});
