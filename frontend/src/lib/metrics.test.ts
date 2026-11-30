import { describe, expect, it } from 'vitest';
import {
  calculateAccuracy,
  calculateConsistency,
  calculateRawWpm,
  calculateWpm,
} from './metrics';

describe('typing metrics', () => {
  it('calculates net and raw words per minute from characters and elapsed time', () => {
    expect(calculateWpm(250, 60)).toBe(50);
    expect(calculateRawWpm(300, 60)).toBe(60);
  });

  it('returns zero WPM when no time has elapsed', () => {
    expect(calculateWpm(100, 0)).toBe(0);
    expect(calculateRawWpm(100, -1)).toBe(0);
  });

  it('treats an empty test as 100% accurate and bounds accuracy to 100%', () => {
    expect(calculateAccuracy(0, 0)).toBe(100);
    expect(calculateAccuracy(4, 5)).toBe(80);
    expect(calculateAccuracy(6, 5)).toBe(100);
  });

  it('returns full consistency for fewer than two samples and zero for a zero-speed series', () => {
    expect(calculateConsistency([])).toBe(100);
    expect(calculateConsistency([{ second: 1, wpm: 0, rawWpm: 0, errors: 0 }])).toBe(100);
    expect(calculateConsistency([
      { second: 1, wpm: 0, rawWpm: 0, errors: 0 },
      { second: 2, wpm: 0, rawWpm: 0, errors: 0 },
    ])).toBe(0);
  });

  it('measures consistency as inverse variation in raw WPM', () => {
    expect(calculateConsistency([
      { second: 1, wpm: 50, rawWpm: 50, errors: 0 },
      { second: 2, wpm: 50, rawWpm: 50, errors: 0 },
    ])).toBe(100);
    expect(calculateConsistency([
      { second: 1, wpm: 40, rawWpm: 40, errors: 0 },
      { second: 2, wpm: 60, rawWpm: 60, errors: 0 },
    ])).toBe(80);
  });
});
