import { useTypingEngine } from './useTypingEngine';
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CompletedTestPayload } from './useTypingEngine';

vi.mock('../lib/wordGenerator', () => ({
  generateWords: () => ({ words: ['cat', 'dog'] }),
}));

function TypingEngineProbe({
  onComplete = () => {},
  mode = 'words',
  modeConfig = '2',
}: {
  onComplete?: (payload: CompletedTestPayload) => void;
  mode?: 'time' | 'words';
  modeConfig?: string;
}) {
  const engine = useTypingEngine({
    mode,
    modeConfig,
    language: 'english',
    punctuation: false,
    numbers: false,
    onComplete,
  });

  return (
    <div>
      <input aria-label="Typing input" onKeyDown={engine.handleKeyDown} />
      <output aria-label="Test status">{engine.status}</output>
      <output aria-label="Active word">{engine.activeWordIndex}</output>
      <output aria-label="Accuracy">{engine.liveAccuracy}</output>
      <output aria-label="Typed words">{engine.typedWords.join('|')}</output>
      {engine.completedPayload && (
        <output aria-label="Completed result">
          {engine.completedPayload.charCorrect}:{engine.completedPayload.charIncorrect}
        </output>
      )}
    </div>
  );
}

afterEach(() => {
  vi.useRealTimers();
});

describe('useTypingEngine', () => {
  it('tracks typing errors, supports backspace, and advances to the next word', async () => {
    const user = userEvent.setup();
    render(<TypingEngineProbe />);
    const input = screen.getByRole('textbox', { name: 'Typing input' });

    expect(screen.getByLabelText('Test status')).toHaveTextContent('idle');
    await user.type(input, 'cax');
    expect(screen.getByLabelText('Test status')).toHaveTextContent('running');
    expect(screen.getByLabelText('Accuracy')).toHaveTextContent('67');

    fireEvent.keyDown(input, { key: 'Backspace', code: 'Backspace' });
    expect(screen.getByLabelText('Typed words')).toHaveTextContent('ca|');
    await user.type(input, 't');
    fireEvent.keyDown(input, { key: ' ', code: 'Space' });

    expect(screen.getByLabelText('Active word')).toHaveTextContent('1');
  });

  it('completes a words test and reports its result exactly once', async () => {
    const user = userEvent.setup();
    const onComplete = vi.fn();
    render(<TypingEngineProbe onComplete={onComplete} />);

    await user.type(screen.getByRole('textbox', { name: 'Typing input' }), 'cat dog');

    expect(screen.getByLabelText('Test status')).toHaveTextContent('finished');
    expect(screen.getByLabelText('Completed result')).toHaveTextContent('7:0');
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete.mock.calls[0][0]).toMatchObject({
      mode: 'words',
      charCorrect: 7,
      charIncorrect: 0,
      durationSeconds: expect.any(Number),
    });
  });

  it('finishes a timed test at its configured duration', () => {
    vi.useFakeTimers();
    vi.spyOn(performance, 'now').mockImplementation(() => Date.now());
    const onComplete = vi.fn<(payload: CompletedTestPayload) => void>();
    render(<TypingEngineProbe mode="time" modeConfig="2" onComplete={onComplete} />);

    fireEvent.keyDown(screen.getByRole('textbox', { name: 'Typing input' }), {
      key: 'a',
      code: 'KeyA',
    });
    act(() => vi.advanceTimersByTime(2_000));

    expect(screen.getByLabelText('Test status')).toHaveTextContent('finished');
    expect(onComplete).toHaveBeenCalledOnce();
    expect(onComplete.mock.calls[0][0].durationSeconds).toBe(2);
  });
});
