import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ModeBar } from './ModeBar';

function renderModeBar() {
  const props = {
    mode: 'time' as const,
    modeConfig: '30',
    language: 'english' as const,
    punctuation: false,
    numbers: false,
    dimmed: false,
    onModeChange: vi.fn(),
    onConfigChange: vi.fn(),
    onLanguageChange: vi.fn(),
    onTogglePunctuation: vi.fn(),
    onToggleNumbers: vi.fn(),
  };
  return { props, ...render(<ModeBar {...props} />) };
}

describe('ModeBar', () => {
  it('exposes test modes, configuration, and language controls', () => {
    const { props } = renderModeBar();

    fireEvent.click(screen.getByRole('button', { name: /words/i }));
    fireEvent.click(screen.getByRole('button', { name: '15' }));
    fireEvent.change(screen.getByRole('combobox', { name: 'Typing language' }), {
      target: { value: 'code_python' },
    });

    expect(props.onModeChange).toHaveBeenCalledWith('words', '25');
    expect(props.onConfigChange).toHaveBeenCalledWith('15');
    expect(props.onLanguageChange).toHaveBeenCalledWith('code_python');
  });

  it('toggles punctuation and number modifiers', () => {
    const { props } = renderModeBar();

    fireEvent.click(screen.getByRole('button', { name: /punctuation/i }));
    fireEvent.click(screen.getByRole('button', { name: /numbers/i }));

    expect(props.onTogglePunctuation).toHaveBeenCalledOnce();
    expect(props.onToggleNumbers).toHaveBeenCalledOnce();
  });
});
