import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Lock, MousePointerClick, RotateCcw } from 'lucide-react';
import { CaretStyle, TestMode } from '../../types';
import { TestStatus } from '../../hooks/useTypingEngine';
import { Keyboard3D, OsKeyboardLayout } from './Keyboard3D';
import { Word } from './Word';

interface TypingAreaProps {
  words: string[];
  typedWords: string[];
  activeWordIndex: number;
  status: TestStatus;
  mode: TestMode;
  modeConfig: string;
  elapsedSeconds: number;
  nextExpectedChar?: string;
  lastKeyFeedback: { code: string; isError: boolean; seq: number } | null;
  capsLock: boolean;
  fontSize: number;
  fontFamily: string;
  caretStyle: CaretStyle;
  smoothCaret: boolean;
  blindMode: boolean;
  showKeyboard: boolean;
  osLayout: OsKeyboardLayout;
  themeId: string;
  keyboardWidth: number;
  onOsLayoutChange: (os: OsKeyboardLayout) => void;
  onThemeChange: (id: string) => void;
  onKeyboardWidthChange: (width: number) => void;
  onVirtualKeyPress: (key: string, code: string) => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  onRestart: () => void;
  onFinishZen: () => void;
}

export function TypingArea({
  words,
  typedWords,
  activeWordIndex,
  status,
  mode,
  modeConfig,
  elapsedSeconds,
  nextExpectedChar,
  lastKeyFeedback,
  capsLock,
  fontSize,
  fontFamily,
  caretStyle,
  smoothCaret,
  blindMode,
  showKeyboard,
  osLayout,
  themeId,
  keyboardWidth,
  onOsLayoutChange,
  onThemeChange,
  onKeyboardWidthChange,
  onVirtualKeyPress,
  onKeyDown,
  onRestart,
  onFinishZen,
}: TypingAreaProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const wordRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [isFocused, setIsFocused] = useState(true);
  const [scrollOffset, setScrollOffset] = useState(0);
  const [caretPos, setCaretPos] = useState({ x: 0, y: 0, width: 2, height: fontSize * 1.35 });
  const tabPressedRef = useRef(false);

  const focusInput = useCallback(() => {
    inputRef.current?.focus();
    setIsFocused(true);
  }, []);

  useEffect(() => {
    focusInput();
  }, [words, focusInput]);

  useLayoutEffect(() => {
    const raf = requestAnimationFrame(() => {
      const activeWordEl = wordRefs.current[activeWordIndex];
      const containerEl = containerRef.current;
      if (!activeWordEl || !containerEl) return;

      const typedLen = (typedWords[activeWordIndex] ?? '').length;
      const anchor = activeWordEl.querySelector(`[data-letter="${typedLen}"]`) as HTMLElement | null;
      const endAnchor = activeWordEl.querySelector(`[data-caret-anchor="${typedLen}"]`) as HTMLElement | null;

      let x = activeWordEl.offsetLeft;
      let y = activeWordEl.offsetTop;
      let width = 2.5;
      const height = Math.round(fontSize * 1.35);

      if (anchor) {
        x = activeWordEl.offsetLeft + anchor.offsetLeft;
        y = activeWordEl.offsetTop + anchor.offsetTop;
        if (caretStyle === 'block' || caretStyle === 'underline') {
          width = Math.max(anchor.offsetWidth, fontSize * 0.55);
        }
      } else if (endAnchor) {
        x = activeWordEl.offsetLeft + endAnchor.offsetLeft;
        y = activeWordEl.offsetTop + endAnchor.offsetTop;
        if (caretStyle === 'block' || caretStyle === 'underline') {
          width = fontSize * 0.55;
        }
      }

      const lineHeight = fontSize * 1.7;
      const currentRow = Math.floor(y / lineHeight);
      const nextScroll = currentRow > 1 ? (currentRow - 1) * lineHeight : 0;

      setScrollOffset(nextScroll);
      setCaretPos({ x, y, width, height });
    });

    return () => cancelAnimationFrame(raf);
  }, [activeWordIndex, typedWords, fontSize, caretStyle, words]);

  const handleGlobalKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      tabPressedRef.current = true;
      window.setTimeout(() => {
        tabPressedRef.current = false;
      }, 600);
      return;
    }
    if (e.key === 'Enter' && tabPressedRef.current) {
      e.preventDefault();
      tabPressedRef.current = false;
      onRestart();
      return;
    }
    if (e.key === 'Enter' && e.shiftKey && mode === 'zen' && status === 'running') {
      e.preventDefault();
      onFinishZen();
      return;
    }
    onKeyDown(e);
  };

  const targetTime = parseInt(modeConfig, 10) || 30;
  const progressPct =
    mode === 'time'
      ? Math.min(100, (elapsedSeconds / targetTime) * 100)
      : mode === 'words' || mode === 'quote'
        ? Math.min(100, (activeWordIndex / Math.max(1, words.length)) * 100)
        : 0;

  const lineHeightPx = Math.round(fontSize * 1.7);
  const viewportHeight = lineHeightPx * 3;

  return (
    <div className="w-full flex flex-col gap-4 sm:gap-5">
      {/* Full-Width Typing Deck Card (Solid Colors) */}
      <div className="w-full rounded-2xl bg-[var(--sub-alt-color)] border border-[var(--sub-color)]/30 shadow-lg overflow-hidden">
        {/* Top Progress Strip */}
        <div className="w-full h-1.5 bg-[var(--bg-color)]">
          <div
            className="h-full bg-[var(--main-color)] transition-all duration-300 ease-out"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Deck Header Bar */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-2.5 border-b border-[var(--sub-color)]/15 text-xs">
          <div className="flex items-center gap-2 text-[var(--sub-color)]">
            <span className="w-2 h-2 rounded-full bg-[var(--main-color)]" />
            <span className="uppercase tracking-wider font-semibold text-[11px]">
              {status === 'running' ? 'live typing' : 'ready'}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            {capsLock && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[var(--main-color)] text-[var(--bg-color)] text-[10px] font-bold">
                <Lock className="w-3 h-3" /> CAPS
              </span>
            )}
            <button
              onClick={onRestart}
              title="Restart test (Tab + Enter)"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--bg-color)] text-[var(--sub-color)] hover:text-[var(--main-color)] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>reset</span>
            </button>
          </div>
        </div>

        {/* Typing Viewport */}
        <div
          onClick={focusInput}
          className="relative w-full px-4 sm:px-7 py-5 cursor-text"
          style={{ height: `${viewportHeight + 40}px`, overflow: 'hidden' }}
        >
          <input
            ref={inputRef}
            type="text"
            aria-label="Typing input"
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            onKeyDown={handleGlobalKeyDown}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            className="absolute opacity-0 pointer-events-none w-px h-px"
          />

          {!isFocused && (
            <div className="absolute inset-0 z-20 flex items-center justify-center bg-[var(--bg-color)]/90">
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--sub-alt-color)] border border-[var(--main-color)] text-sm text-[var(--text-color)]">
                <MousePointerClick className="w-4 h-4 text-[var(--main-color)]" />
                Click deck or press any key to resume
              </span>
            </div>
          )}

          <div
            ref={containerRef}
            className="relative font-typing transition-transform duration-150 ease-out"
            style={{
              transform: `translate3d(0, -${scrollOffset}px, 0)`,
              fontSize: `${fontSize}px`,
              lineHeight: `${lineHeightPx}px`,
              fontFamily: `"${fontFamily}", monospace`,
              letterSpacing: '0.02em',
            }}
          >
            {caretStyle !== 'off' && isFocused && (
              <div
                className={`pointer-events-none absolute top-0 left-0 z-10 ${
                  status === 'idle' ? 'caret-idle' : ''
                } ${smoothCaret ? 'transition-transform duration-[85ms] ease-out' : ''}`}
                style={{
                  transform: `translate3d(${caretPos.x}px, ${
                    caretStyle === 'underline' ? caretPos.y + caretPos.height - 3 : caretPos.y + 2
                  }px, 0)`,
                  width: `${caretPos.width}px`,
                  height: caretStyle === 'underline' ? '3px' : `${caretPos.height}px`,
                  backgroundColor:
                    caretStyle === 'block'
                      ? 'color-mix(in srgb, var(--caret-color) 35%, transparent)'
                      : 'var(--caret-color)',
                  borderRadius: caretStyle === 'line' ? '2px' : '3px',
                }}
              />
            )}

            <div className="flex flex-wrap content-start">
              {words.map((word, idx) => (
                <Word
                  key={`${idx}-${word}`}
                  word={word}
                  typed={typedWords[idx] ?? ''}
                  isActive={idx === activeWordIndex}
                  isPast={idx < activeWordIndex}
                  blindMode={blindMode}
                  wordRef={(el) => {
                    wordRefs.current[idx] = el;
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Full-Width 3D Mechanical Keyboard */}
      {showKeyboard && (
        <Keyboard3D
          nextExpectedChar={nextExpectedChar}
          lastKeyFeedback={lastKeyFeedback}
          capsLock={capsLock}
          osLayout={osLayout}
          themeId={themeId}
          keyboardWidth={keyboardWidth}
          onOsLayoutChange={onOsLayoutChange}
          onThemeChange={onThemeChange}
          onKeyboardWidthChange={onKeyboardWidthChange}
          onVirtualKeyPress={onVirtualKeyPress}
        />
      )}
    </div>
  );
}
