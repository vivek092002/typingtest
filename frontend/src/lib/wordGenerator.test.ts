import { afterEach, describe, expect, it, vi } from 'vitest';
import englishWords from '../data/words/english_200.json';
import quotes from '../data/quotes.json';
import { generateWords } from './wordGenerator';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('generateWords', () => {
  it('produces the configured minimum number of words with a stable random source', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);

    const result = generateWords({
      mode: 'words',
      modeConfig: '3',
      language: 'english',
      punctuation: false,
      numbers: false,
    });

    expect(result.words).toHaveLength(10);
    expect(result.words).toEqual(Array(10).fill(englishWords[0]));
  });

  it('returns the selected quote text, split into words, with its source', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const quote = quotes.find((item) => item.length === 'short')!;

    const result = generateWords({
      mode: 'quote',
      modeConfig: 'short',
      language: 'english',
      punctuation: false,
      numbers: false,
    });

    expect(result.words).toEqual(quote.text.split(/\s+/));
    expect(result.quoteSource).toBe(quote.source);
  });
});
