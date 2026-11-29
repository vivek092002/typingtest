import { useEffect, useState } from 'react';
import { Monitor, Sparkles } from 'lucide-react';
import { THEME_PRESETS, getThemePreset } from '../../data/themes';
import { ThemeUniverse } from '../../types';

export type OsKeyboardLayout = 'mac' | 'windows';

interface KeyDef {
  code: string;
  label: string;
  subLabel?: string;
  /** Keycap width in standard 1u mechanical units */
  u: number;
  align?: 'left' | 'right' | 'center';
  role?: 'alpha' | 'mod' | 'accent';
}

function getKeyboardRows(osLayout: OsKeyboardLayout): KeyDef[][] {
  const bottomModifiersLeft: KeyDef[] =
    osLayout === 'mac'
      ? [
          { code: 'ControlLeft', label: 'ctrl', u: 1.25, role: 'mod' },
          { code: 'AltLeft', label: 'opt', u: 1.25, role: 'mod' },
          { code: 'MetaLeft', label: 'cmd', u: 1.25, role: 'mod' },
        ]
      : [
          { code: 'ControlLeft', label: 'ctrl', u: 1.25, role: 'mod' },
          { code: 'MetaLeft', label: 'win', u: 1.25, role: 'mod' },
          { code: 'AltLeft', label: 'alt', u: 1.25, role: 'mod' },
        ];

  const bottomModifiersRight: KeyDef[] =
    osLayout === 'mac'
      ? [
          { code: 'MetaRight', label: 'cmd', u: 1.25, role: 'mod' },
          { code: 'AltRight', label: 'opt', u: 1.25, role: 'mod' },
          { code: 'ContextMenu', label: 'fn', u: 1.25, role: 'mod' },
          { code: 'ControlRight', label: 'ctrl', u: 1.25, role: 'mod' },
        ]
      : [
          { code: 'AltRight', label: 'alt', u: 1.25, role: 'mod' },
          { code: 'MetaRight', label: 'fn', u: 1.25, role: 'mod' },
          { code: 'ContextMenu', label: 'menu', u: 1.25, role: 'mod' },
          { code: 'ControlRight', label: 'ctrl', u: 1.25, role: 'mod' },
        ];

  return [
    [
      { code: 'Backquote', label: '`', subLabel: '~', u: 1, role: 'accent' },
      { code: 'Digit1', label: '1', subLabel: '!', u: 1 },
      { code: 'Digit2', label: '2', subLabel: '@', u: 1 },
      { code: 'Digit3', label: '3', subLabel: '#', u: 1 },
      { code: 'Digit4', label: '4', subLabel: '$', u: 1 },
      { code: 'Digit5', label: '5', subLabel: '%', u: 1 },
      { code: 'Digit6', label: '6', subLabel: '^', u: 1 },
      { code: 'Digit7', label: '7', subLabel: '&', u: 1 },
      { code: 'Digit8', label: '8', subLabel: '*', u: 1 },
      { code: 'Digit9', label: '9', subLabel: '(', u: 1 },
      { code: 'Digit0', label: '0', subLabel: ')', u: 1 },
      { code: 'Minus', label: '-', subLabel: '_', u: 1 },
      { code: 'Equal', label: '=', subLabel: '+', u: 1 },
      { code: 'Backspace', label: 'bksp', u: 2, align: 'right', role: 'mod' },
    ],
    [
      { code: 'Tab', label: 'tab', u: 1.5, align: 'left', role: 'mod' },
      { code: 'KeyQ', label: 'Q', u: 1 },
      { code: 'KeyW', label: 'W', u: 1 },
      { code: 'KeyE', label: 'E', u: 1 },
      { code: 'KeyR', label: 'R', u: 1 },
      { code: 'KeyT', label: 'T', u: 1 },
      { code: 'KeyY', label: 'Y', u: 1 },
      { code: 'KeyU', label: 'U', u: 1 },
      { code: 'KeyI', label: 'I', u: 1 },
      { code: 'KeyO', label: 'O', u: 1 },
      { code: 'KeyP', label: 'P', u: 1 },
      { code: 'BracketLeft', label: '[', subLabel: '{', u: 1 },
      { code: 'BracketRight', label: ']', subLabel: '}', u: 1 },
      { code: 'Backslash', label: '\\', subLabel: '|', u: 1.5, role: 'mod' },
    ],
    [
      { code: 'CapsLock', label: 'caps', u: 1.75, align: 'left', role: 'mod' },
      { code: 'KeyA', label: 'A', u: 1 },
      { code: 'KeyS', label: 'S', u: 1 },
      { code: 'KeyD', label: 'D', u: 1 },
      { code: 'KeyF', label: 'F', u: 1 },
      { code: 'KeyG', label: 'G', u: 1 },
      { code: 'KeyH', label: 'H', u: 1 },
      { code: 'KeyJ', label: 'J', u: 1 },
      { code: 'KeyK', label: 'K', u: 1 },
      { code: 'KeyL', label: 'L', u: 1 },
      { code: 'Semicolon', label: ';', subLabel: ':', u: 1 },
      { code: 'Quote', label: "'", subLabel: '"', u: 1 },
      { code: 'Enter', label: 'enter', u: 2.25, align: 'right', role: 'accent' },
    ],
    [
      { code: 'ShiftLeft', label: 'shift', u: 2.25, align: 'left', role: 'mod' },
      { code: 'KeyZ', label: 'Z', u: 1 },
      { code: 'KeyX', label: 'X', u: 1 },
      { code: 'KeyC', label: 'C', u: 1 },
      { code: 'KeyV', label: 'V', u: 1 },
      { code: 'KeyB', label: 'B', u: 1 },
      { code: 'KeyN', label: 'N', u: 1 },
      { code: 'KeyM', label: 'M', u: 1 },
      { code: 'Comma', label: ',', subLabel: '<', u: 1 },
      { code: 'Period', label: '.', subLabel: '>', u: 1 },
      { code: 'Slash', label: '/', subLabel: '?', u: 1 },
      { code: 'ShiftRight', label: 'shift', u: 2.75, align: 'right', role: 'mod' },
    ],
    [
      ...bottomModifiersLeft,
      { code: 'Space', label: '', u: 6.25, role: 'accent' },
      ...bottomModifiersRight,
    ],
  ];
}

const CHAR_TO_CODE: Record<string, { code: string; shift?: boolean }> = {
  ' ': { code: 'Space' },
  '`': { code: 'Backquote' }, '~': { code: 'Backquote', shift: true },
  '1': { code: 'Digit1' }, '!': { code: 'Digit1', shift: true },
  '2': { code: 'Digit2' }, '@': { code: 'Digit2', shift: true },
  '3': { code: 'Digit3' }, '#': { code: 'Digit3', shift: true },
  '4': { code: 'Digit4' }, '$': { code: 'Digit4', shift: true },
  '5': { code: 'Digit5' }, '%': { code: 'Digit5', shift: true },
  '6': { code: 'Digit6' }, '^': { code: 'Digit6', shift: true },
  '7': { code: 'Digit7' }, '&': { code: 'Digit7', shift: true },
  '8': { code: 'Digit8' }, '*': { code: 'Digit8', shift: true },
  '9': { code: 'Digit9' }, '(': { code: 'Digit9', shift: true },
  '0': { code: 'Digit0' }, ')': { code: 'Digit0', shift: true },
  '-': { code: 'Minus' }, '_': { code: 'Minus', shift: true },
  '=': { code: 'Equal' }, '+': { code: 'Equal', shift: true },
  '[': { code: 'BracketLeft' }, '{': { code: 'BracketLeft', shift: true },
  ']': { code: 'BracketRight' }, '}': { code: 'BracketRight', shift: true },
  '\\': { code: 'Backslash' }, '|': { code: 'Backslash', shift: true },
  ';': { code: 'Semicolon' }, ':': { code: 'Semicolon', shift: true },
  "'": { code: 'Quote' }, '"': { code: 'Quote', shift: true },
  ',': { code: 'Comma' }, '<': { code: 'Comma', shift: true },
  '.': { code: 'Period' }, '>': { code: 'Period', shift: true },
  '/': { code: 'Slash' }, '?': { code: 'Slash', shift: true },
};

function getTargetCodes(char?: string): Set<string> {
  const codes = new Set<string>();
  if (!char) return codes;
  if (char >= 'a' && char <= 'z') {
    codes.add(`Key${char.toUpperCase()}`);
    return codes;
  }
  if (char >= 'A' && char <= 'Z') {
    codes.add(`Key${char}`);
    codes.add('ShiftLeft');
    return codes;
  }
  const mapped = CHAR_TO_CODE[char];
  if (mapped) {
    codes.add(mapped.code);
    if (mapped.shift) codes.add('ShiftLeft');
  }
  return codes;
}

interface Keyboard3DProps {
  nextExpectedChar?: string;
  lastKeyFeedback?: { code: string; isError: boolean; seq: number } | null;
  capsLock: boolean;
  osLayout: OsKeyboardLayout;
  themeId: string;
  onOsLayoutChange: (os: OsKeyboardLayout) => void;
  onThemeChange: (id: string) => void;
}

export function Keyboard3D({
  nextExpectedChar,
  lastKeyFeedback,
  capsLock,
  osLayout,
  themeId,
  onOsLayoutChange,
  onThemeChange,
}: Keyboard3DProps) {
  const [pressedCodes, setPressedCodes] = useState<Set<string>>(new Set());
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const activePreset = getThemePreset(themeId);
  const [universeFilter, setUniverseFilter] = useState<ThemeUniverse>(
    activePreset.universe === 'studio' ? 'marvel' : activePreset.universe
  );

  useEffect(() => {
    if (activePreset.universe !== 'studio') {
      setUniverseFilter(activePreset.universe);
    }
  }, [activePreset.universe]);

  const kbPalette = activePreset.keyboard;
  const visibleThemes = THEME_PRESETS.filter((t) => t.universe === universeFilter);

  useEffect(() => {
    if (lastKeyFeedback?.isError) {
      const code = lastKeyFeedback.code;
      setErrorCode(code);
      const timer = window.setTimeout(
        () => setErrorCode((curr) => (curr === code ? null : curr)),
        200
      );
      return () => window.clearTimeout(timer);
    }
  }, [lastKeyFeedback]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const code = e.code;
      setPressedCodes((prev) => {
        if (prev.has(code)) return prev;
        const next = new Set(prev);
        next.add(code);
        return next;
      });
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const code = e.code;
      setPressedCodes((prev) => {
        if (!prev.has(code)) return prev;
        const next = new Set(prev);
        next.delete(code);
        return next;
      });
    };

    const onBlur = () => setPressedCodes(new Set());

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  const rows = getKeyboardRows(osLayout);
  const targetCodes = getTargetCodes(nextExpectedChar);

  return (
    <div className="w-full select-none" style={{ perspective: '1100px' }}>
      {/* Full-width Tilted 3D Mechanical Keyboard Chassis */}
      <div
        className="relative w-full rounded-2xl p-2.5 sm:p-4 transition-colors duration-200"
        style={{
          backgroundColor: kbPalette.chassisBg,
          border: `2px solid color-mix(in srgb, ${kbPalette.chassisBorder} 55%, transparent)`,
          boxShadow: `0 28px 55px rgba(0,0,0,0.55), 0 0 32px color-mix(in srgb, ${kbPalette.glowColor} 14%, transparent), inset 0 1px 0 rgba(255,255,255,0.14)`,
          transform: 'rotateX(10deg)',
          transformStyle: 'preserve-3d',
        }}
      >
        {/* Top Bezel Controls: Universe Tabs (Marvel / DC / Studio) + Character Pills + Mac/Win Switch */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5 px-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <div className="inline-flex items-center bg-black/40 p-0.5 rounded-lg border border-white/10 mr-1">
              {(['marvel', 'dc', 'studio'] as const).map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => setUniverseFilter(u)}
                  className="px-2 py-0.5 rounded-md text-[10px] uppercase font-bold tracking-wider transition-colors cursor-pointer"
                  style={{
                    backgroundColor: universeFilter === u ? kbPalette.accentBg : 'transparent',
                    color: universeFilter === u ? kbPalette.accentText : '#94a3b8',
                  }}
                >
                  {u}
                </button>
              ))}
            </div>

            <Sparkles className="w-3 h-3 hidden sm:inline" style={{ color: kbPalette.glowColor }} />
            {visibleThemes.map((t) => {
              const active = t.id === activePreset.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onThemeChange(t.id)}
                  className="px-2 py-0.5 rounded-md text-[10px] font-semibold transition-all cursor-pointer"
                  style={{
                    backgroundColor: active ? t.keyboard.accentBg : 'rgba(255,255,255,0.06)',
                    color: active ? t.keyboard.accentText : '#cbd5e1',
                    border: active
                      ? `1px solid ${t.keyboard.glowColor}`
                      : '1px solid rgba(255,255,255,0.08)',
                  }}
                >
                  {t.name}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1 bg-black/35 p-0.5 rounded-lg border border-white/10 text-[10px]">
            <Monitor className="w-3 h-3 ml-1.5 opacity-70" />
            {(['mac', 'windows'] as const).map((os) => (
              <button
                key={os}
                type="button"
                onClick={() => onOsLayoutChange(os)}
                className="px-2 py-0.5 rounded-md uppercase font-semibold transition-colors cursor-pointer"
                style={{
                  backgroundColor: osLayout === os ? kbPalette.accentBg : 'transparent',
                  color: osLayout === os ? kbPalette.accentText : '#94a3b8',
                }}
              >
                {os}
              </button>
            ))}
          </div>
        </div>

        {/* Recessed Switch Plate */}
        <div className="w-full rounded-xl p-2 sm:p-2.5 bg-black/45 border border-black/60 shadow-inner flex flex-col gap-2 sm:gap-2.5">
          {rows.map((row, rIdx) => (
            <div key={rIdx} className="w-full flex items-stretch gap-1 sm:gap-1.5">
              {row.map((keyDef) => {
                const isPressed = pressedCodes.has(keyDef.code);
                const isError = isPressed && errorCode === keyDef.code;
                const isTarget = targetCodes.has(keyDef.code);
                const isHomeRowBump = keyDef.code === 'KeyF' || keyDef.code === 'KeyJ';

                const role = keyDef.role ?? 'alpha';
                const baseBg =
                  role === 'accent'
                    ? kbPalette.accentBg
                    : role === 'mod'
                      ? kbPalette.modBg
                      : kbPalette.alphaBg;
                const skirtColor =
                  role === 'accent'
                    ? kbPalette.accentSkirt
                    : role === 'mod'
                      ? kbPalette.modSkirt
                      : kbPalette.alphaSkirt;
                const baseText =
                  role === 'accent'
                    ? kbPalette.accentText
                    : role === 'mod'
                      ? kbPalette.modText
                      : kbPalette.alphaText;

                return (
                  <div
                    key={keyDef.code}
                    className={`relative h-10 sm:h-12 md:h-[52px] rounded-lg transition-all duration-75 flex flex-col justify-center px-1.5 sm:px-2.5 min-w-0 ${
                      keyDef.align === 'left'
                        ? 'items-start'
                        : keyDef.align === 'right'
                          ? 'items-end'
                          : 'items-center'
                    }`}
                    style={{
                      flex: `${keyDef.u} 1 0%`,
                      transform: isPressed ? 'translateY(6px)' : 'translateY(0px)',
                      backgroundColor: isError ? '#ff2e55' : baseBg,
                      color: isError ? '#ffffff' : baseText,
                      boxShadow: isPressed
                        ? `0 2px 0 0 ${skirtColor}, 0 0 18px ${
                            isError ? '#ff2e55' : kbPalette.glowColor
                          }, inset 0 2px 4px rgba(255,255,255,0.35)`
                        : isTarget
                          ? `0 8px 0 0 ${skirtColor}, 0 10px 16px rgba(0,0,0,0.45), 0 0 14px ${kbPalette.glowColor}, inset 0 2px 0 rgba(255,255,255,0.3)`
                          : `0 8px 0 0 ${skirtColor}, 0 10px 14px rgba(0,0,0,0.42), inset 0 2px 0 rgba(255,255,255,0.22)`,
                      border: isTarget
                        ? `2px solid ${kbPalette.glowColor}`
                        : '1px solid rgba(255,255,255,0.14)',
                    }}
                  >
                    {/* Sculpted keycap dish highlight */}
                    <span className="pointer-events-none absolute inset-x-1 top-1 h-1/2 rounded-t-md bg-gradient-to-b from-white/15 to-transparent" />

                    {keyDef.subLabel && (
                      <span className="relative text-[9px] sm:text-[10px] leading-none opacity-80 mb-0.5">
                        {keyDef.subLabel}
                      </span>
                    )}
                    <span
                      className={`relative leading-none font-bold truncate ${
                        role === 'mod'
                          ? 'text-[9px] sm:text-[10px] uppercase tracking-wider'
                          : 'text-[11px] sm:text-xs md:text-sm'
                      }`}
                    >
                      {keyDef.label}
                    </span>

                    {/* Spacebar Character Edition branding */}
                    {keyDef.code === 'Space' && (
                      <span className="relative text-[9px] uppercase tracking-[0.25em] opacity-75 font-bold">
                        {kbPalette.subtitle}
                      </span>
                    )}

                    {/* Caps Lock LED */}
                    {keyDef.code === 'CapsLock' && (
                      <span
                        className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full"
                        style={{
                          backgroundColor: capsLock ? kbPalette.glowColor : 'rgba(0,0,0,0.35)',
                          boxShadow: capsLock ? `0 0 8px ${kbPalette.glowColor}` : 'none',
                        }}
                      />
                    )}

                    {/* F & J tactile homing bar */}
                    {isHomeRowBump && (
                      <span className="absolute bottom-1.5 w-3.5 h-0.5 rounded-full bg-current opacity-60" />
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
