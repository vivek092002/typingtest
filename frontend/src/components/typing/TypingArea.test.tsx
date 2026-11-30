import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { TypingArea } from './TypingArea';

function renderTypingArea(onRestart = vi.fn()) {
  return {
    onRestart,
    ...render(
      <TypingArea
        words={['hello']}
        typedWords={['']}
        activeWordIndex={0}
        status="idle"
        mode="time"
        modeConfig="30"
        elapsedSeconds={0}
        nextExpectedChar="h"
        lastKeyFeedback={null}
        capsLock={false}
        fontSize={24}
        fontFamily="JetBrains Mono"
        caretStyle="line"
        smoothCaret
        blindMode={false}
        showKeyboard={false}
        osLayout="mac"
        themeId="obsidian_mint"
        onOsLayoutChange={vi.fn()}
        onThemeChange={vi.fn()}
        onKeyDown={vi.fn()}
        onRestart={onRestart}
        onFinishZen={vi.fn()}
      />
    ),
  };
}

describe('TypingArea', () => {
  it('restarts the typing test immediately on Tab without moving focus', () => {
    const { onRestart } = renderTypingArea();
    const input = screen.getByRole('textbox', { name: 'Typing input' });
    const event = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });

    input.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(true);
    expect(onRestart).toHaveBeenCalledTimes(1);
    expect(screen.getByTitle('Restart test (Tab)')).toBeInTheDocument();
  });

  it('keeps the visible reset button working', () => {
    const { onRestart } = renderTypingArea();

    fireEvent.click(screen.getByRole('button', { name: 'reset' }));

    expect(onRestart).toHaveBeenCalledTimes(1);
  });
});
