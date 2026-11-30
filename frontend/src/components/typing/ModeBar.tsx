import { Clock, Hash, Quote, Sparkles, Type } from 'lucide-react';
import { LanguageMode, TestMode } from '../../types';

interface ModeBarProps {
  mode: TestMode;
  modeConfig: string;
  language: LanguageMode;
  punctuation: boolean;
  numbers: boolean;
  dimmed: boolean;
  onModeChange: (mode: TestMode, defaultConfig: string) => void;
  onConfigChange: (config: string) => void;
  onLanguageChange: (lang: LanguageMode) => void;
  onTogglePunctuation: () => void;
  onToggleNumbers: () => void;
}

const TIME_OPTIONS = ['15', '30', '60', '120'];
const WORD_OPTIONS = ['10', '25', '50', '100'];
const QUOTE_OPTIONS = ['short', 'medium', 'long'];

export function ModeBar({
  mode,
  modeConfig,
  language,
  punctuation,
  numbers,
  dimmed,
  onModeChange,
  onConfigChange,
  onLanguageChange,
  onTogglePunctuation,
  onToggleNumbers,
}: ModeBarProps) {
  const subOptions =
    mode === 'time'
      ? TIME_OPTIONS
      : mode === 'words'
        ? WORD_OPTIONS
        : mode === 'quote'
          ? QUOTE_OPTIONS
          : [];

  return (
    <div
      className={`flex flex-wrap items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[var(--sub-alt-color)] text-xs transition-opacity duration-300 ${
        dimmed ? 'opacity-15 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Modifiers */}
      {(mode === 'time' || mode === 'words') && (
        <>
          <button
            onClick={onTogglePunctuation}
            className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
              punctuation
                ? 'text-[var(--main-color)] font-semibold'
                : 'text-[var(--sub-color)] hover:text-[var(--text-color)]'
            }`}
          >
            @ punctuation
          </button>
          <button
            onClick={onToggleNumbers}
            className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
              numbers
                ? 'text-[var(--main-color)] font-semibold'
                : 'text-[var(--sub-color)] hover:text-[var(--text-color)]'
            }`}
          >
            # numbers
          </button>
          <span className="h-4 w-px bg-[var(--sub-color)]/30 mx-1" />
        </>
      )}

      {/* Modes */}
      <button
        onClick={() => onModeChange('time', '30')}
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
          mode === 'time'
            ? 'text-[var(--main-color)] font-semibold'
            : 'text-[var(--sub-color)] hover:text-[var(--text-color)]'
        }`}
      >
        <Clock className="w-3.5 h-3.5" /> time
      </button>
      <button
        onClick={() => onModeChange('words', '25')}
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
          mode === 'words'
            ? 'text-[var(--main-color)] font-semibold'
            : 'text-[var(--sub-color)] hover:text-[var(--text-color)]'
        }`}
      >
        <Type className="w-3.5 h-3.5" /> words
      </button>
      <button
        onClick={() => onModeChange('quote', 'medium')}
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
          mode === 'quote'
            ? 'text-[var(--main-color)] font-semibold'
            : 'text-[var(--sub-color)] hover:text-[var(--text-color)]'
        }`}
      >
        <Quote className="w-3.5 h-3.5" /> quote
      </button>
      <button
        onClick={() => onModeChange('zen', 'zen')}
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
          mode === 'zen'
            ? 'text-[var(--main-color)] font-semibold'
            : 'text-[var(--sub-color)] hover:text-[var(--text-color)]'
        }`}
      >
        <Sparkles className="w-3.5 h-3.5" /> zen
      </button>

      {subOptions.length > 0 && (
        <>
          <span className="h-4 w-px bg-[var(--sub-color)]/30 mx-1" />
          {subOptions.map((opt) => (
            <button
              key={opt}
              onClick={() => onConfigChange(opt)}
              className={`px-2 py-1 rounded-md transition-colors cursor-pointer tabular-nums ${
                modeConfig === opt
                  ? 'text-[var(--main-color)] font-semibold'
                  : 'text-[var(--sub-color)] hover:text-[var(--text-color)]'
              }`}
            >
              {opt}
            </button>
          ))}
        </>
      )}

      {mode !== 'quote' && (
        <>
          <span className="h-4 w-px bg-[var(--sub-color)]/30 mx-1" />
          <div className="inline-flex items-center gap-1 text-[var(--sub-color)]">
            <Hash className="w-3 h-3" />
            <select
              aria-label="Typing language"
              value={language}
              onChange={(e) => onLanguageChange(e.target.value as LanguageMode)}
              className="bg-transparent text-[var(--sub-color)] hover:text-[var(--text-color)] focus:outline-none cursor-pointer"
            >
              <option value="english" className="bg-[var(--sub-alt-color)]">english</option>
              <option value="code_ts" className="bg-[var(--sub-alt-color)]">typescript</option>
              <option value="code_java" className="bg-[var(--sub-alt-color)]">java</option>
              <option value="code_python" className="bg-[var(--sub-alt-color)]">python</option>
            </select>
          </div>
        </>
      )}
    </div>
  );
}
