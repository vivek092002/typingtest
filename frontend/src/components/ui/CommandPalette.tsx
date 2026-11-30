import { Command } from 'cmdk';
import { Palette, Sliders, Type, Volume2 } from 'lucide-react';
import { THEME_PRESETS } from '../../data/themes';
import { CaretStyle, SoundProfile, UserSettings } from '../../types';

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  settings: UserSettings;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
}

const FONTS = ['JetBrains Mono', 'Fira Code', 'Roboto Mono'];
const CARETS: CaretStyle[] = ['line', 'block', 'underline', 'off'];
const SOUNDS: SoundProfile[] = ['off', 'mechanical', 'thock', 'soft'];

export function CommandPalette({
  open,
  onOpenChange,
  settings,
  onUpdateSettings,
}: CommandPaletteProps) {
  return (
    <Command.Dialog open={open} onOpenChange={onOpenChange} label="Command Palette">
      <Command.Input placeholder="Type a command, theme, font, or sound..." />
      <Command.List>
        <Command.Empty className="py-6 text-center text-xs text-[var(--sub-color)]">
          No matching command found.
        </Command.Empty>

        {(['marvel', 'dc', 'anime', 'studio'] as const).map((universe) => (
          <Command.Group
            key={universe}
            heading={
              universe === 'marvel'
                ? 'Marvel Universe'
                : universe === 'dc'
                  ? 'DC Universe'
                  : universe === 'anime'
                    ? 'Anime Themes'
                    : 'Studio Themes'
            }
          >
            {THEME_PRESETS.filter((t) => t.universe === universe).map((theme) => (
              <Command.Item
                key={theme.id}
                onSelect={() => {
                  onUpdateSettings({ theme: theme.id });
                  onOpenChange(false);
                }}
              >
                <span className="inline-flex items-center gap-2">
                  <Palette className="w-3.5 h-3.5" />
                  {theme.name}
                  {settings.theme === theme.id && (
                    <span className="text-[11px] text-[var(--main-color)]">(active)</span>
                  )}
                </span>
                <span className="flex items-center gap-1">
                  <span
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: theme.tokens.bg }}
                  />
                  <span
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: theme.tokens.main }}
                  />
                  <span
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: theme.keyboard.accentBg }}
                  />
                </span>
              </Command.Item>
            ))}
          </Command.Group>
        ))}

        <Command.Group heading="Fonts">
          {FONTS.map((font) => (
            <Command.Item
              key={font}
              onSelect={() => {
                onUpdateSettings({ fontFamily: font });
                onOpenChange(false);
              }}
            >
              <span className="inline-flex items-center gap-2">
                <Type className="w-3.5 h-3.5" /> Font: {font}
              </span>
              {settings.fontFamily === font && (
                <span className="text-[11px] text-[var(--main-color)]">active</span>
              )}
            </Command.Item>
          ))}
        </Command.Group>

        <Command.Group heading="Caret & Audio">
          {CARETS.map((caret) => (
            <Command.Item
              key={caret}
              onSelect={() => {
                onUpdateSettings({ caretStyle: caret });
                onOpenChange(false);
              }}
            >
              <span className="inline-flex items-center gap-2">
                <Sliders className="w-3.5 h-3.5" /> Caret: {caret}
              </span>
              {settings.caretStyle === caret && (
                <span className="text-[11px] text-[var(--main-color)]">active</span>
              )}
            </Command.Item>
          ))}
          {SOUNDS.map((sound) => (
            <Command.Item
              key={sound}
              onSelect={() => {
                onUpdateSettings({ soundProfile: sound });
                onOpenChange(false);
              }}
            >
              <span className="inline-flex items-center gap-2">
                <Volume2 className="w-3.5 h-3.5" /> Sound: {sound}
              </span>
              {settings.soundProfile === sound && (
                <span className="text-[11px] text-[var(--main-color)]">active</span>
              )}
            </Command.Item>
          ))}
        </Command.Group>

        <Command.Group heading="Toggles">
          <Command.Item
            onSelect={() => {
              onUpdateSettings({ showLiveWpm: !settings.showLiveWpm });
              onOpenChange(false);
            }}
          >
            <span>Toggle Live WPM ({settings.showLiveWpm ? 'on' : 'off'})</span>
          </Command.Item>
          <Command.Item
            onSelect={() => {
              onUpdateSettings({ blindMode: !settings.blindMode });
              onOpenChange(false);
            }}
          >
            <span>Toggle Blind Mode ({settings.blindMode ? 'on' : 'off'})</span>
          </Command.Item>
          <Command.Item
            onSelect={() => {
              onUpdateSettings({ smoothCaret: !settings.smoothCaret });
              onOpenChange(false);
            }}
          >
            <span>Toggle Smooth Caret ({settings.smoothCaret ? 'on' : 'off'})</span>
          </Command.Item>
        </Command.Group>
      </Command.List>
    </Command.Dialog>
  );
}
