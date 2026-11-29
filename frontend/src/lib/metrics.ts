import { WpmSample } from '../types';

export function calculateWpm(correctChars: number, elapsedSeconds: number): number {
  if (elapsedSeconds <= 0) return 0;
  return Number(((correctChars / 5) / (elapsedSeconds / 60)).toFixed(2));
}

export function calculateRawWpm(totalTypedChars: number, elapsedSeconds: number): number {
  if (elapsedSeconds <= 0) return 0;
  return Number(((totalTypedChars / 5) / (elapsedSeconds / 60)).toFixed(2));
}

export function calculateAccuracy(correctKeystrokes: number, totalKeystrokes: number): number {
  if (totalKeystrokes <= 0) return 100;
  return Number(Math.min(100, (correctKeystrokes / totalKeystrokes) * 100).toFixed(2));
}

export function calculateConsistency(samples: WpmSample[]): number {
  if (samples.length < 2) return 100;
  const wpms = samples.map((s) => s.rawWpm);
  const mean = wpms.reduce((a, b) => a + b, 0) / wpms.length;
  if (mean <= 0) return 0;
  const variance = wpms.reduce((sum, v) => sum + (v - mean) ** 2, 0) / wpms.length;
  const stdDev = Math.sqrt(variance);
  const cv = (stdDev / mean) * 100;
  return Number(Math.max(0, Math.min(100, 100 - cv)).toFixed(2));
}
