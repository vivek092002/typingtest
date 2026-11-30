import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { UserSettings } from '../../types';
import { CommandPalette } from './CommandPalette';

const settings: UserSettings = {
  theme: 'obsidian_mint',
  customThemeJson: null,
  fontFamily: 'JetBrains Mono',
  fontSize: 24,
  caretStyle: 'line',
  smoothCaret: true,
  soundProfile: 'off',
  showLiveWpm: true,
  blindMode: false,
};

describe('CommandPalette', () => {
  it('applies a selected theme and closes the palette', async () => {
    const user = userEvent.setup();
    const onUpdateSettings = vi.fn();
    const onOpenChange = vi.fn();
    render(
      <CommandPalette
        open
        onOpenChange={onOpenChange}
        settings={settings}
        onUpdateSettings={onUpdateSettings}
      />
    );

    await user.click(screen.getByRole('option', { name: /Sakura Drift/ }));

    expect(onUpdateSettings).toHaveBeenCalledWith({ theme: 'sakura_drift' });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('shows a useful empty state when no command matches', () => {
    render(
      <CommandPalette
        open
        onOpenChange={vi.fn()}
        settings={settings}
        onUpdateSettings={vi.fn()}
      />
    );

    fireEvent.change(screen.getByPlaceholderText(/Type a command/), {
      target: { value: 'nothing-matches-this' },
    });

    expect(screen.getByText('No matching command found.')).toBeInTheDocument();
  });
});
