import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CompletedTestPayload } from '../../hooks/useTypingEngine';
import { ResultsScreen } from './ResultsScreen';

const payload: CompletedTestPayload = {
  mode: 'words',
  modeConfig: '10',
  language: 'english',
  punctuation: false,
  numbers: false,
  wpm: 47.5,
  rawWpm: 52.3,
  accuracy: 96,
  consistency: 91,
  charCorrect: 20,
  charIncorrect: 1,
  charExtra: 0,
  charMissed: 2,
  durationSeconds: 1,
  wpmTimeline: [],
  keyStats: [],
  missedWords: ['world'],
};

describe('ResultsScreen', () => {
  it('renders the result summary and exposes actions for the next run', () => {
    const onNextTest = vi.fn();
    const onRepeatTest = vi.fn();
    const onPracticeMissed = vi.fn();
    render(
      <ResultsScreen
        payload={payload}
        isNewPb
        onNextTest={onNextTest}
        onRepeatTest={onRepeatTest}
        onPracticeMissed={onPracticeMissed}
      />
    );

    expect(screen.getByText('48')).toBeInTheDocument();
    expect(screen.getByText('PB')).toBeInTheDocument();
    expect(screen.getByText(/words 10 · english/)).toBeInTheDocument();
    expect(screen.getByText(/Test completed under 1 second/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Next Test/ }));
    fireEvent.click(screen.getByRole('button', { name: /Repeat Test/ }));
    fireEvent.click(screen.getByRole('button', { name: /Practice Missed/ }));

    expect(onNextTest).toHaveBeenCalledOnce();
    expect(onRepeatTest).toHaveBeenCalledOnce();
    expect(onPracticeMissed).toHaveBeenCalledOnce();
  });
});
