import english200 from '../data/words/english_200.json';
import codeKeywords from '../data/words/code_keywords.json';
import quotes from '../data/quotes.json';
import { LanguageMode, TestMode } from '../types';

const PUNCTUATION_ENDINGS = ['.', ',', ',', ';', '!', '?'];

export interface GeneratedTest {
  words: string[];
  quoteSource?: string;
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function generateWords(params: {
  mode: TestMode;
  modeConfig: string;
  language: LanguageMode;
  punctuation: boolean;
  numbers: boolean;
  weakKeys?: string[];
}): GeneratedTest {
  const { mode, modeConfig, language, punctuation, numbers, weakKeys } = params;

  if (mode === 'quote') {
    const filtered = quotes.filter((q) => q.length === modeConfig);
    const pool = filtered.length > 0 ? filtered : quotes;
    const chosen = pickRandom(pool);
    return {
      words: chosen.text.split(/\s+/),
      quoteSource: chosen.source,
    };
  }

  const baseList: string[] =
    language === 'english'
      ? english200
      : codeKeywords[language] ?? english200;

  // Bias toward weak keys if provided
  const weightedPool: string[] =
    weakKeys && weakKeys.length > 0 && language === 'english'
      ? [
          ...baseList,
          ...baseList.filter((w) => weakKeys.some((k) => w.includes(k))),
          ...baseList.filter((w) => weakKeys.some((k) => w.includes(k))),
        ]
      : baseList;

  const targetCount =
    mode === 'words'
      ? Math.max(10, parseInt(modeConfig, 10) || 25)
      : mode === 'zen'
        ? 40
        : 120; // Initial buffer for timed mode (appends more if needed)

  const words: string[] = [];
  let capitalizeNext = punctuation;

  for (let i = 0; i < targetCount; i++) {
    if (numbers && Math.random() < 0.14) {
      words.push(String(Math.floor(Math.random() * 999) + 1));
      capitalizeNext = false;
      continue;
    }

    let word = pickRandom(weightedPool);
    if (punctuation && language === 'english') {
      if (capitalizeNext) {
        word = word.charAt(0).toUpperCase() + word.slice(1);
        capitalizeNext = false;
      }
      if (Math.random() < 0.18) {
        const mark = pickRandom(PUNCTUATION_ENDINGS);
        word += mark;
        if (mark === '.' || mark === '!' || mark === '?') {
          capitalizeNext = true;
        }
      }
    }
    words.push(word);
  }

  return { words };
}
