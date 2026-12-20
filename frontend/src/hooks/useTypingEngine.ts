import { useCallback, useEffect, useRef, useState } from 'react';
import {
  calculateAccuracy,
  calculateConsistency,
  calculateRawWpm,
  calculateWpm,
} from '../lib/metrics';
import { generateWords } from '../lib/wordGenerator';
import { KeyStatDelta, LanguageMode, TestMode, WpmSample } from '../types';

export type TestStatus = 'idle' | 'running' | 'finished';

export interface CompletedTestPayload {
  mode: TestMode;
  modeConfig: string;
  language: LanguageMode;
  punctuation: boolean;
  numbers: boolean;
  wpm: number;
  rawWpm: number;
  accuracy: number;
  consistency: number;
  charCorrect: number;
  charIncorrect: number;
  charExtra: number;
  charMissed: number;
  durationSeconds: number;
  wpmTimeline: WpmSample[];
  keyStats: KeyStatDelta[];
  missedWords: string[];
  quoteSource?: string;
}

interface UseTypingEngineProps {
  mode: TestMode;
  modeConfig: string;
  language: LanguageMode;
  punctuation: boolean;
  numbers: boolean;
  onSound?: (isError: boolean) => void;
  onComplete?: (payload: CompletedTestPayload) => void;
}

export function useTypingEngine({
  mode,
  modeConfig,
  language,
  punctuation,
  numbers,
  onSound,
  onComplete,
}: UseTypingEngineProps) {
  const [words, setWords] = useState<string[]>([]);
  const [quoteSource, setQuoteSource] = useState<string | undefined>(undefined);
  const [typedWords, setTypedWords] = useState<string[]>([]);
  const [activeWordIndex, setActiveWordIndex] = useState(0);
  const [status, setStatus] = useState<TestStatus>('idle');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [liveWpm, setLiveWpm] = useState(0);
  const [liveAccuracy, setLiveAccuracy] = useState(100);
  const [streak, setStreak] = useState(0);
  const [capsLock, setCapsLock] = useState(false);
  const [lastKeyFeedback, setLastKeyFeedback] = useState<{
    code: string;
    isError: boolean;
    seq: number;
  } | null>(null);
  const [completedPayload, setCompletedPayload] = useState<CompletedTestPayload | null>(null);

  const startTimeRef = useRef<number | null>(null);
  const lastKeyTimeRef = useRef<number | null>(null);
  const totalKeystrokesRef = useRef(0);
  const correctKeystrokesRef = useRef(0);
  const timelineRef = useRef<WpmSample[]>([]);
  const secondErrorsRef = useRef(0);
  const keyMapRef = useRef<Map<string, { hits: number; misses: number; totalLatency: number }>>(new Map());
  const typedWordsRef = useRef<string[]>([]);
  const activeIdxRef = useRef(0);
  const wordsRef = useRef<string[]>([]);

  const initTest = useCallback(
    (customWords?: string[], customSource?: string) => {
      const generated = customWords
        ? { words: customWords, quoteSource: customSource }
        : generateWords({ mode, modeConfig, language, punctuation, numbers });

      wordsRef.current = generated.words;
      typedWordsRef.current = generated.words.map(() => '');
      activeIdxRef.current = 0;

      setWords(generated.words);
      setQuoteSource(generated.quoteSource);
      setTypedWords(typedWordsRef.current);
      setActiveWordIndex(0);
      setStatus('idle');
      setElapsedSeconds(0);
      setLiveWpm(0);
      setLiveAccuracy(100);
      setStreak(0);
      setLastKeyFeedback(null);
      setCompletedPayload(null);

      startTimeRef.current = null;
      lastKeyTimeRef.current = null;
      totalKeystrokesRef.current = 0;
      correctKeystrokesRef.current = 0;
      timelineRef.current = [];
      secondErrorsRef.current = 0;
      keyMapRef.current = new Map();
    },
    [mode, modeConfig, language, punctuation, numbers]
  );

  useEffect(() => {
    initTest();
  }, [initTest]);

  const computeCharBreakdown = useCallback((upToWordInclusive: number) => {
    let charCorrect = 0;
    let charIncorrect = 0;
    let charExtra = 0;
    let charMissed = 0;
    const missedWords: string[] = [];

    const limit = Math.min(upToWordInclusive, wordsRef.current.length - 1);
    for (let i = 0; i <= limit; i++) {
      const target = wordsRef.current[i] ?? '';
      const typed = typedWordsRef.current[i] ?? '';
      let wordHasError = false;

      const minLen = Math.min(target.length, typed.length);
      for (let j = 0; j < minLen; j++) {
        if (typed[j] === target[j]) {
          charCorrect++;
        } else {
          charIncorrect++;
          wordHasError = true;
        }
      }
      if (typed.length > target.length) {
        charExtra += typed.length - target.length;
        wordHasError = true;
      } else if (i < limit && typed.length < target.length) {
        charMissed += target.length - typed.length;
        wordHasError = true;
      }
      // Count space after completed words as correct char
      if (i < limit && !wordHasError) {
        charCorrect++;
      }
      if (wordHasError && target) {
        missedWords.push(target);
      }
    }

    return { charCorrect, charIncorrect, charExtra, charMissed, missedWords };
  }, []);

  const finishTest = useCallback(() => {
    if (status === 'finished') return;
    const now = performance.now();
    const elapsed = startTimeRef.current
      ? Math.max(1, Math.round((now - startTimeRef.current) / 1000))
      : 1;
    const duration =
      mode === 'time' ? parseInt(modeConfig, 10) || elapsed : elapsed;

    const breakdown = computeCharBreakdown(activeIdxRef.current);
    const totalTyped =
      breakdown.charCorrect + breakdown.charIncorrect + breakdown.charExtra;

    const finalWpm = calculateWpm(breakdown.charCorrect, duration);
    const finalRaw = calculateRawWpm(totalTyped, duration);
    const finalAcc = calculateAccuracy(
      correctKeystrokesRef.current,
      totalKeystrokesRef.current
    );
    const finalConsistency = calculateConsistency(timelineRef.current);

    const keyStats: KeyStatDelta[] = Array.from(keyMapRef.current.entries()).map(
      ([keyChar, stat]) => {
        const total = stat.hits + stat.misses;
        return {
          keyChar,
          hits: stat.hits,
          misses: stat.misses,
          avgLatencyMs: total > 0 ? Number((stat.totalLatency / total).toFixed(2)) : 0,
        };
      }
    );

    const payload: CompletedTestPayload = {
      mode,
      modeConfig,
      language,
      punctuation,
      numbers,
      wpm: finalWpm,
      rawWpm: finalRaw,
      accuracy: finalAcc,
      consistency: finalConsistency,
      charCorrect: breakdown.charCorrect,
      charIncorrect: breakdown.charIncorrect,
      charExtra: breakdown.charExtra,
      charMissed: breakdown.charMissed,
      durationSeconds: duration,
      wpmTimeline: timelineRef.current,
      keyStats,
      missedWords: Array.from(new Set(breakdown.missedWords)),
      quoteSource,
    };

    setStatus('finished');
    setCompletedPayload(payload);
    onComplete?.(payload);
  }, [status, mode, modeConfig, language, punctuation, numbers, computeCharBreakdown, quoteSource, onComplete]);

  // 1-second timer & WPM sampler
  useEffect(() => {
    if (status !== 'running') return;

    const interval = window.setInterval(() => {
      if (!startTimeRef.current) return;
      const secs = Math.floor((performance.now() - startTimeRef.current) / 1000);
      setElapsedSeconds(secs);

      const breakdown = computeCharBreakdown(activeIdxRef.current);
      const totalTyped =
        breakdown.charCorrect + breakdown.charIncorrect + breakdown.charExtra;
      const wpm = calculateWpm(breakdown.charCorrect, Math.max(1, secs));
      const rawWpm = calculateRawWpm(totalTyped, Math.max(1, secs));

      setLiveWpm(Math.round(wpm));
      timelineRef.current.push({
        second: secs,
        wpm,
        rawWpm,
        errors: secondErrorsRef.current,
      });
      secondErrorsRef.current = 0;

      if (mode === 'time') {
        const target = parseInt(modeConfig, 10) || 30;
        if (secs >= target) {
          finishTest();
        }
      }
    }, 1000);

    return () => window.clearInterval(interval);
  }, [status, mode, modeConfig, computeCharBreakdown, finishTest]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      setCapsLock(e.getModifierState('CapsLock'));

      if (status === 'finished') return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      const key = e.key;
      if (key === 'Tab' || key === 'Escape') return;

      if (key === 'Backspace') {
        e.preventDefault();
        const idx = activeIdxRef.current;
        const currentTyped = typedWordsRef.current[idx] ?? '';
        if (currentTyped.length > 0) {
          const updated = [...typedWordsRef.current];
          updated[idx] = currentTyped.slice(0, -1);
          typedWordsRef.current = updated;
          setTypedWords(updated);
          onSound?.(false);
        } else if (idx > 0) {
          // Allow backspacing into previous word if it was incorrect or incomplete
          const prevTarget = wordsRef.current[idx - 1];
          const prevTyped = typedWordsRef.current[idx - 1];
          if (prevTyped !== prevTarget) {
            activeIdxRef.current = idx - 1;
            setActiveWordIndex(idx - 1);
            onSound?.(false);
          }
        }
        return;
      }

      if (key === ' ') {
        e.preventDefault();
        const idx = activeIdxRef.current;
        if ((typedWordsRef.current[idx] ?? '').length === 0) return;

        if (status === 'idle') {
          startTimeRef.current = performance.now();
          setStatus('running');
        }

        const nextIdx = idx + 1;
        // Append more words dynamically in time/zen modes
        if ((mode === 'time' || mode === 'zen') && nextIdx >= wordsRef.current.length - 30) {
          const more = generateWords({ mode, modeConfig, language, punctuation, numbers });
          wordsRef.current = [...wordsRef.current, ...more.words];
          typedWordsRef.current = [...typedWordsRef.current, ...more.words.map(() => '')];
          setWords(wordsRef.current);
          setTypedWords(typedWordsRef.current);
        }

        if ((mode === 'words' || mode === 'quote') && nextIdx >= wordsRef.current.length) {
          finishTest();
          return;
        }

        activeIdxRef.current = nextIdx;
        setActiveWordIndex(nextIdx);
        onSound?.(false);
        return;
      }

      if (key.length === 1) {
        e.preventDefault();
        const now = performance.now();
        if (status === 'idle') {
          startTimeRef.current = now;
          setStatus('running');
        }

        const latency = lastKeyTimeRef.current ? Math.min(2000, now - lastKeyTimeRef.current) : 120;
        lastKeyTimeRef.current = now;

        const idx = activeIdxRef.current;
        const targetWord = wordsRef.current[idx] ?? '';
        const currentTyped = typedWordsRef.current[idx] ?? '';
        if (currentTyped.length >= targetWord.length + 12) return;

        const expectedChar = targetWord[currentTyped.length];
        const isCorrect = key === expectedChar;

        totalKeystrokesRef.current += 1;
        if (isCorrect) {
          correctKeystrokesRef.current += 1;
          setStreak((s) => s + 1);
        } else {
          secondErrorsRef.current += 1;
          setStreak(0);
        }
        setLiveAccuracy(
          Math.round(
            calculateAccuracy(correctKeystrokesRef.current, totalKeystrokesRef.current)
          )
        );
        setLastKeyFeedback({
          code: e.code,
          isError: !isCorrect,
          seq: totalKeystrokesRef.current,
        });

        // Track per-key analytics for single ASCII letters/symbols
        if (expectedChar && expectedChar.length === 1) {
          const stat = keyMapRef.current.get(expectedChar) ?? {
            hits: 0,
            misses: 0,
            totalLatency: 0,
          };
          if (isCorrect) stat.hits += 1;
          else stat.misses += 1;
          stat.totalLatency += latency;
          keyMapRef.current.set(expectedChar, stat);
        }

        const updated = [...typedWordsRef.current];
        updated[idx] = currentTyped + key;
        typedWordsRef.current = updated;
        setTypedWords(updated);
        onSound?.(!isCorrect);

        // Auto-finish on last character of last word in words/quote mode if exact match
        if (
          (mode === 'words' || mode === 'quote') &&
          idx === wordsRef.current.length - 1 &&
          updated[idx] === targetWord
        ) {
          finishTest();
        }
      }
    },
    [status, mode, modeConfig, language, punctuation, numbers, onSound, finishTest]
  );

  const repeatTest = useCallback(() => {
    initTest([...wordsRef.current], quoteSource);
  }, [initTest, quoteSource]);

  const practiceMissed = useCallback(() => {
    if (!completedPayload || completedPayload.missedWords.length === 0) return;
    const pool = completedPayload.missedWords;
    const drill: string[] = [];
    for (let i = 0; i < 25; i++) {
      drill.push(pool[i % pool.length]);
    }
    initTest(drill);
  }, [completedPayload, initTest]);

  const processVirtualKey = useCallback(
    (key: string, code: string) => {
      const syntheticEvent = {
        key,
        code,
        ctrlKey: false,
        metaKey: false,
        altKey: false,
        getModifierState: () => capsLock,
        preventDefault: () => {},
      } as unknown as React.KeyboardEvent<HTMLInputElement>;
      handleKeyDown(syntheticEvent);
    },
    [handleKeyDown, capsLock]
  );

  const activeTargetWord = words[activeWordIndex] ?? '';
  const activeTypedWord = typedWords[activeWordIndex] ?? '';
  const nextExpectedChar =
    activeTypedWord.length < activeTargetWord.length
      ? activeTargetWord[activeTypedWord.length]
      : ' ';

  return {
    words,
    quoteSource,
    typedWords,
    activeWordIndex,
    status,
    elapsedSeconds,
    liveWpm,
    liveAccuracy,
    streak,
    nextExpectedChar,
    lastKeyFeedback,
    capsLock,
    completedPayload,
    handleKeyDown,
    processVirtualKey,
    restartTest: () => initTest(),
    repeatTest,
    practiceMissed,
    finishZen: finishTest,
  };
}
