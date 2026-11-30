import { afterEach, describe, expect, it } from 'vitest';
import { applyThemeTokens, getThemePreset, THEME_PRESETS } from './themes';

afterEach(() => {
  document.documentElement.removeAttribute('data-theme');
  document.documentElement.removeAttribute('style');
});

describe('theme presets', () => {
  it('provides a non-empty palette for each theme and falls back for unknown ids', () => {
    expect(THEME_PRESETS.length).toBeGreaterThan(0);
    expect(THEME_PRESETS.every((theme) => theme.tokens.bg && theme.keyboard.alphaBg)).toBe(true);
    expect(getThemePreset('not-a-theme')).toBe(THEME_PRESETS[0]);
  });

  it('applies the selected palette tokens to the document root', () => {
    const preset = getThemePreset('sakura_drift');

    applyThemeTokens('sakura_drift');

    expect(document.documentElement).toHaveAttribute('data-theme', 'sakura_drift');
    expect(document.documentElement.style.getPropertyValue('--bg-color')).toBe(preset.tokens.bg);
    expect(document.documentElement.style.getPropertyValue('--main-color')).toBe(preset.tokens.main);
  });

  it('applies custom token overrides only for the custom theme', () => {
    applyThemeTokens('custom', { bg: '#ffffff', main: '#000000' });

    expect(document.documentElement.style.getPropertyValue('--bg-color')).toBe('#ffffff');
    expect(document.documentElement.style.getPropertyValue('--main-color')).toBe('#000000');
  });
});
