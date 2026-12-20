import { useEffect, useState } from 'react';
import { Maximize2, Monitor, Sparkles } from 'lucide-react';
import { THEME_PRESETS, getThemePreset } from '../../data/themes';
import { ThemeUniverse } from '../../types';

export type OsKeyboardLayout = 'mac' | 'windows';

const CHARACTER_MARKS: Record<string, { initials: string; motif: string }> = {
  obsidian_mint: { initials: 'KF', motif: '//' },
  iron_man: { initials: 'IM', motif: '⌁' },
  captain_america: { initials: 'CA', motif: '★' },
  spider_man: { initials: 'SM', motif: '◆' },
  black_panther: { initials: 'BP', motif: '✦' },
  hulk: { initials: 'HU', motif: '✊' },
  thor: { initials: 'TH', motif: '⌁' },
  batman: { initials: 'BM', motif: '◢◣' },
  superman: { initials: 'SU', motif: 'S' },
  flash: { initials: 'FL', motif: 'ϟ' },
  wonder_woman: { initials: 'WW', motif: 'W' },
  green_lantern: { initials: 'GL', motif: '◉' },
  aquaman: { initials: 'AQ', motif: 'Ψ' },
  sakura_drift: { initials: 'SD', motif: '✿' },
  midnight_ronin: { initials: 'MR', motif: '刃' },
  starbound: { initials: 'ST', motif: '✦' },
};

function CharacterBackdrop({ themeId, color }: { themeId: string; color: string }) {
  const character = CHARACTER_MARKS[themeId] ?? CHARACTER_MARKS.obsidian_mint;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 flex items-center justify-end overflow-hidden opacity-20"
    >
      <svg
        viewBox="0 0 720 420"
        className="absolute right-[-2%] bottom-[-12%] h-[125%] w-[55%]"
        fill="none"
      >
        <circle cx="470" cy="185" r="116" fill={color} fillOpacity="0.16" />
        <circle cx="470" cy="185" r="82" stroke={color} strokeWidth="8" />
        <path
          d="M470 106c-52 0-94 42-94 94v42h188v-42c0-52-42-94-94-94Z"
          fill={color}
          fillOpacity="0.2"
          stroke={color}
          strokeWidth="8"
        />
        <path
          d="M300 410c12-102 74-158 170-158s158 56 170 158"
          fill={color}
          fillOpacity="0.24"
          stroke={color}
          strokeWidth="10"
        />
        <path d="M412 174h116M470 116v116" stroke={color} strokeWidth="5" opacity="0.75" />
        <text
          x="470"
          y="218"
          textAnchor="middle"
          fill={color}
          fontFamily="JetBrains Mono, monospace"
          fontSize="82"
          fontWeight="900"
        >
          {character.motif}
        </text>
      </svg>
      <div
        className="mr-2 sm:mr-6 select-none text-right leading-[0.72]"
        style={{ WebkitTextStroke: `3px ${color}`, color: 'transparent' }}
      >
        <div className="text-[4.5rem] sm:text-[8rem] font-black tracking-[-0.12em]">
          {character.initials}
        </div>
      </div>
    </div>
  );
}

interface KeyDef {
  code: string;
  label: string;
  subLabel?: string;
  keyValue?: string;
  u: number;
  align?: 'left' | 'right' | 'center';
  role?: 'alpha' | 'mod' | 'accent';
}

function getKeyboardRows(osLayout: OsKeyboardLayout): KeyDef[][] {
  const isMac = osLayout === 'mac';

  const bottomModifiersLeft: KeyDef[] = isMac
    ? [
        { code: 'Fn', label: 'fn', u: 1, role: 'mod' },
        { code: 'ControlLeft', label: 'control', subLabel: '⌃', u: 1, role: 'mod' },
        { code: 'AltLeft', label: 'option', subLabel: '⌥', u: 1, role: 'mod' },
        { code: 'MetaLeft', label: 'command', subLabel: '⌘', u: 1.35, role: 'mod' },
      ]
    : [
        { code: 'ControlLeft', label: 'ctrl', u: 1.25, role: 'mod' },
        { code: 'MetaLeft', label: 'win', subLabel: '⊞', u: 1.25, role: 'mod' },
        { code: 'AltLeft', label: 'alt', u: 1.25, role: 'mod' },
      ];

  const bottomModifiersRight: KeyDef[] = isMac
    ? [
        { code: 'MetaRight', label: 'command', subLabel: '⌘', u: 1.35, role: 'mod' },
        { code: 'AltRight', label: 'option', subLabel: '⌥', u: 1, role: 'mod' },
        { code: 'ControlRight', label: 'control', subLabel: '⌃', u: 1, role: 'mod' },
      ]
    : [
        { code: 'AltRight', label: 'alt', u: 1.25, role: 'mod' },
        { code: 'MetaRight', label: 'fn', u: 1.25, role: 'mod' },
        { code: 'ContextMenu', label: 'menu', u: 1.25, role: 'mod' },
        { code: 'ControlRight', label: 'ctrl', u: 1.25, role: 'mod' },
      ];

  return [
    [
      { code: 'Backquote', label: '`', subLabel: '~', keyValue: '`', u: 1, role: 'accent' },
      { code: 'Digit1', label: '1', subLabel: '!', keyValue: '1', u: 1 },
      { code: 'Digit2', label: '2', subLabel: '@', keyValue: '2', u: 1 },
      { code: 'Digit3', label: '3', subLabel: '#', keyValue: '3', u: 1 },
      { code: 'Digit4', label: '4', subLabel: '$', keyValue: '4', u: 1 },
      { code: 'Digit5', label: '5', subLabel: '%', keyValue: '5', u: 1 },
      { code: 'Digit6', label: '6', subLabel: '^', keyValue: '6', u: 1 },
      { code: 'Digit7', label: '7', subLabel: '&', keyValue: '7', u: 1 },
      { code: 'Digit8', label: '8', subLabel: '*', keyValue: '8', u: 1 },
      { code: 'Digit9', label: '9', subLabel: '(', keyValue: '9', u: 1 },
      { code: 'Digit0', label: '0', subLabel: ')', keyValue: '0', u: 1 },
      { code: 'Minus', label: '-', subLabel: '_', keyValue: '-', u: 1 },
      { code: 'Equal', label: '=', subLabel: '+', keyValue: '=', u: 1 },
      {
        code: 'Backspace',
        label: isMac ? 'delete' : 'backspace',
        keyValue: 'Backspace',
        u: 2,
        align: 'right',
        role: 'mod',
      },
    ],
    [
      { code: 'Tab', label: isMac ? 'tab ⇥' : 'tab', u: 1.5, align: 'left', role: 'mod' },
      { code: 'KeyQ', label: 'Q', keyValue: 'q', u: 1 },
      { code: 'KeyW', label: 'W', keyValue: 'w', u: 1 },
      { code: 'KeyE', label: 'E', keyValue: 'e', u: 1 },
      { code: 'KeyR', label: 'R', keyValue: 'r', u: 1 },
      { code: 'KeyT', label: 'T', keyValue: 't', u: 1 },
      { code: 'KeyY', label: 'Y', keyValue: 'y', u: 1 },
      { code: 'KeyU', label: 'U', keyValue: 'u', u: 1 },
      { code: 'KeyI', label: 'I', keyValue: 'i', u: 1 },
      { code: 'KeyO', label: 'O', keyValue: 'o', u: 1 },
      { code: 'KeyP', label: 'P', keyValue: 'p', u: 1 },
      { code: 'BracketLeft', label: '[', subLabel: '{', keyValue: '[', u: 1 },
      { code: 'BracketRight', label: ']', subLabel: '}', keyValue: ']', u: 1 },
      { code: 'Backslash', label: '\\', subLabel: '|', keyValue: '\\', u: 1.5, role: 'mod' },
    ],
    [
      { code: 'CapsLock', label: isMac ? 'caps lock' : 'caps', u: 1.75, align: 'left', role: 'mod' },
      { code: 'KeyA', label: 'A', keyValue: 'a', u: 1 },
      { code: 'KeyS', label: 'S', keyValue: 's', u: 1 },
      { code: 'KeyD', label: 'D', keyValue: 'd', u: 1 },
      { code: 'KeyF', label: 'F', keyValue: 'f', u: 1 },
      { code: 'KeyG', label: 'G', keyValue: 'g', u: 1 },
      { code: 'KeyH', label: 'H', keyValue: 'h', u: 1 },
      { code: 'KeyJ', label: 'J', keyValue: 'j', u: 1 },
      { code: 'KeyK', label: 'K', keyValue: 'k', u: 1 },
      { code: 'KeyL', label: 'L', keyValue: 'l', u: 1 },
      { code: 'Semicolon', label: ';', subLabel: ':', keyValue: ';', u: 1 },
      { code: 'Quote', label: "'", subLabel: '"', keyValue: "'", u: 1 },
      {
        code: 'Enter',
        label: isMac ? 'return ↵' : 'enter ↵',
        u: 2.25,
        align: 'right',
        role: 'accent',
      },
    ],
    [
      { code: 'ShiftLeft', label: isMac ? 'shift ⇧' : 'shift', u: 2.25, align: 'left', role: 'mod' },
      { code: 'KeyZ', label: 'Z', keyValue: 'z', u: 1 },
      { code: 'KeyX', label: 'X', keyValue: 'x', u: 1 },
      { code: 'KeyC', label: 'C', keyValue: 'c', u: 1 },
      { code: 'KeyV', label: 'V', keyValue: 'v', u: 1 },
      { code: 'KeyB', label: 'B', keyValue: 'b', u: 1 },
      { code: 'KeyN', label: 'N', keyValue: 'n', u: 1 },
      { code: 'KeyM', label: 'M', keyValue: 'm', u: 1 },
      { code: 'Comma', label: ',', subLabel: '<', keyValue: ',', u: 1 },
      { code: 'Period', label: '.', subLabel: '>', keyValue: '.', u: 1 },
      { code: 'Slash', label: '/', subLabel: '?', keyValue: '/', u: 1 },
      { code: 'ShiftRight', label: isMac ? 'shift ⇧' : 'shift', u: 2.75, align: 'right', role: 'mod' },
    ],
    [
      ...bottomModifiersLeft,
      { code: 'Space', label: '', keyValue: ' ', u: isMac ? 5.3 : 6.25, role: 'accent' },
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
  keyboardWidth: number;
  onOsLayoutChange: (os: OsKeyboardLayout) => void;
  onThemeChange: (id: string) => void;
  onKeyboardWidthChange: (width: number) => void;
  onVirtualKeyPress?: (key: string, code: string) => void;
}

export function Keyboard3D({
  nextExpectedChar,
  lastKeyFeedback,
  capsLock,
  osLayout,
  themeId,
  keyboardWidth,
  onOsLayoutChange,
  onThemeChange,
  onKeyboardWidthChange,
  onVirtualKeyPress,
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

  const handleMouseKeyClick = (keyDef: KeyDef) => {
    if (!keyDef.keyValue || !onVirtualKeyPress) return;
    setPressedCodes((prev) => {
      const next = new Set(prev);
      next.add(keyDef.code);
      return next;
    });
    onVirtualKeyPress(keyDef.keyValue, keyDef.code);
    window.setTimeout(() => {
      setPressedCodes((prev) => {
        const next = new Set(prev);
        next.delete(keyDef.code);
        return next;
      });
    }, 110);
  };

  const rows = getKeyboardRows(osLayout);
  const targetCodes = getTargetCodes(nextExpectedChar);
  const keyHeightPx = Math.round(44 + ((keyboardWidth - 640) / (1150 - 640)) * 16);

  return (
    <div
      className="w-full mx-auto select-none transition-[max-width] duration-75"
      style={{ maxWidth: `${keyboardWidth}px`, perspective: '1200px' }}
    >
      {/* Solid-Color Tilted 3D Mechanical Keyboard Chassis */}
      <div
        className="relative w-full overflow-hidden p-2.5 sm:p-4 transition-colors duration-200"
        style={{
          backgroundColor: kbPalette.chassisBg,
          border: `2px solid ${kbPalette.chassisBorder}`,
          boxShadow: '0 20px 36px rgba(0,0,0,0.45)',
          transform: 'rotateX(9deg)',
          transformStyle: 'preserve-3d',
        }}
      >
        <CharacterBackdrop themeId={themeId} color={kbPalette.glowColor} />

        {/* Top Bezel Controls: Universe Tabs (Marvel / DC / Studio) + Character Pills + Mac/Win Switch */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 mb-2.5 px-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <div className="inline-flex items-center bg-black/40 p-0.5 rounded-lg border border-white/10 mr-1">
              {(['marvel', 'dc', 'anime', 'studio'] as const).map((u) => (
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

            <Sparkles className="w-3 h-3 hidden sm:inline" style={{ color: kbPalette.accentBg }} />
            {visibleThemes.map((t) => {
              const active = t.id === activePreset.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onThemeChange(t.id)}
                  className="px-2 py-0.5 rounded-md text-[10px] font-semibold transition-colors cursor-pointer"
                  style={{
                    backgroundColor: active ? t.keyboard.accentBg : 'rgba(255,255,255,0.08)',
                    color: active ? t.keyboard.accentText : '#cbd5e1',
                    border: active
                      ? `1px solid ${t.keyboard.chassisBorder}`
                      : '1px solid rgba(255,255,255,0.1)',
                  }}
                >
                  {t.name}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Real-time Keyboard Size Slider */}
            <div className="flex items-center gap-1.5 bg-black/40 px-2 py-0.5 rounded-lg border border-white/10 text-[10px]">
              <Maximize2 className="w-3 h-3 opacity-75" />
              <input
                type="range"
                min={640}
                max={1150}
                step={10}
                value={keyboardWidth}
                aria-label="Keyboard size"
                onChange={(e) => onKeyboardWidthChange(Number(e.target.value))}
                className="w-20 sm:w-24 cursor-pointer"
                style={{ accentColor: kbPalette.accentBg }}
              />
              <span className="tabular-nums font-semibold min-w-[38px] text-right text-slate-200">
                {keyboardWidth}px
              </span>
            </div>

            {/* Mac / Windows Switch */}
            <div className="flex items-center gap-1 bg-black/40 p-0.5 rounded-lg border border-white/10 text-[10px]">
              <Monitor className="w-3 h-3 ml-1.5 opacity-75" />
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
        </div>

        {/* Recessed Switch Plate */}
        <div className="w-full rounded-xl px-2 sm:px-3 pt-3.5 pb-4 bg-black/55 border border-black/70 flex flex-col gap-3 sm:gap-3.5">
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
                  <button
                    key={keyDef.code}
                    type="button"
                    tabIndex={-1}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleMouseKeyClick(keyDef);
                    }}
                    className={`relative rounded-lg transition-all duration-75 flex flex-col justify-center px-1.5 sm:px-2.5 min-w-0 cursor-pointer ${
                      keyDef.align === 'left'
                        ? 'items-start'
                        : keyDef.align === 'right'
                          ? 'items-end'
                          : 'items-center'
                    }`}
                    style={{
                      height: `${keyHeightPx}px`,
                      flex: `${keyDef.u} 1 0%`,
                      transform: isPressed ? 'translateY(7px)' : 'translateY(-3px)',
                      backgroundColor: isError ? '#ff2e55' : baseBg,
                      color: isError ? '#ffffff' : baseText,
                      border: isTarget
                        ? `3px solid ${kbPalette.glowColor}`
                        : '3px solid rgba(0,0,0,0.82)',
                      boxShadow: isPressed
                        ? `0 2px 0 0 ${skirtColor}, 0 3px 4px rgba(0,0,0,0.45)`
                        : `0 11px 0 0 ${skirtColor}, 0 14px 16px rgba(0,0,0,0.5), inset 0 2px 0 rgba(255,255,255,0.28)`,
                      border: isTarget
                        ? `2px solid ${kbPalette.chassisBorder}`
                        : '1px solid rgba(255,255,255,0.16)',
                    }}
                  >
                    {keyDef.subLabel && (
                      <span className="relative text-[10px] sm:text-[12px] leading-none font-black opacity-95 mb-0.5">
                        {keyDef.subLabel}
                      </span>
                    )}
                    <span
                      className={`relative leading-none font-black truncate ${
                        role === 'mod'
                          ? 'text-[9px] sm:text-[10px] tracking-wide'
                          : 'text-[11px] sm:text-xs md:text-sm'
                      }`}
                    >
                      {keyDef.label}
                    </span>

                    {keyDef.code === 'Space' && (
                      <span className="relative text-[9px] uppercase tracking-[0.25em] opacity-80 font-bold">
                        {kbPalette.subtitle}
                      </span>
                    )}

                    {keyDef.code === 'CapsLock' && (
                      <span
                        className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full"
                        style={{
                          backgroundColor: capsLock ? kbPalette.accentBg : 'rgba(0,0,0,0.35)',
                        }}
                      />
                    )}

                    {isHomeRowBump && (
                      <span className="absolute bottom-1.5 w-3.5 h-0.5 rounded-full bg-current opacity-60" />
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
