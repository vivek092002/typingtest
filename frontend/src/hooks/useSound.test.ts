import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useSound } from './useSound';
import { SoundProfile } from '../types';

function createAudioContextMock() {
  const oscillator = {
    type: 'sine',
    frequency: {
      setValueAtTime: vi.fn(),
      exponentialRampToValueAtTime: vi.fn(),
    },
    connect: vi.fn(),
    start: vi.fn(),
    stop: vi.fn(),
  };
  const gain = {
    gain: {
      setValueAtTime: vi.fn(),
      exponentialRampToValueAtTime: vi.fn(),
    },
    connect: vi.fn(),
  };
  const context = {
    currentTime: 1,
    state: 'running',
    destination: {},
    createOscillator: vi.fn(() => oscillator),
    createGain: vi.fn(() => gain),
    resume: vi.fn().mockResolvedValue(undefined),
  };

  class MockAudioContext {
    currentTime = context.currentTime;
    state = context.state;
    destination = context.destination;
    createOscillator = context.createOscillator;
    createGain = context.createGain;
    resume = context.resume;
  }

  Object.defineProperty(window, 'AudioContext', {
    configurable: true,
    value: MockAudioContext,
  });
  return { context, oscillator };
}

afterEach(() => {
  Reflect.deleteProperty(window, 'AudioContext');
});

describe('useSound', () => {
  it('keeps normal key sounds off while still playing the distinct error sound', () => {
    const { context, oscillator } = createAudioContextMock();
    const { result } = renderHook(() => useSound('off'));

    act(() => result.current.playKey());
    expect(context.createOscillator).not.toHaveBeenCalled();

    act(() => result.current.playKey(true));
    expect(context.createOscillator).toHaveBeenCalledOnce();
    expect(oscillator.frequency.setValueAtTime).toHaveBeenCalledWith(160, 1);
    expect(oscillator.start).toHaveBeenCalledOnce();
  });

  it.each<SoundProfile>(['mechanical', 'thock', 'soft'])(
    'plays the %s key sound profile',
    (profile) => {
      const { context } = createAudioContextMock();
      const { result } = renderHook(() => useSound(profile));

      act(() => result.current.playKey());

      expect(context.createOscillator).toHaveBeenCalledOnce();
    }
  );

  it('plays the app click sound', () => {
    const { context, oscillator } = createAudioContextMock();
    const { result } = renderHook(() => useSound('off'));

    act(() => result.current.playClick());

    expect(context.createOscillator).toHaveBeenCalledOnce();
    expect(oscillator.frequency.setValueAtTime).toHaveBeenCalledWith(780, 1);
  });
});
