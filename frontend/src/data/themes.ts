import { ThemePreset, ThemeTokens } from '../types';

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'obsidian_mint',
    name: 'Obsidian Mint',
    isDark: true,
    tokens: {
      bg: '#0d1117',
      sub: '#6e7681',
      subAlt: '#161b22',
      text: '#e6edf3',
      main: '#2ee6a6',
      caret: '#2ee6a6',
      error: '#ff5c7c',
      errorExtra: '#9e2a45',
    },
  },
  {
    id: 'cyber_iris',
    name: 'Cyber Iris',
    isDark: true,
    tokens: {
      bg: '#0f0e17',
      sub: '#72757e',
      subAlt: '#181625',
      text: '#fffffe',
      main: '#ff8906',
      caret: '#2cb67d',
      error: '#e53170',
      errorExtra: '#8f1d44',
    },
  },
  {
    id: 'warm_espresso',
    name: 'Warm Espresso',
    isDark: true,
    tokens: {
      bg: '#1c1613',
      sub: '#8c7a6b',
      subAlt: '#261e1a',
      text: '#f2e8df',
      main: '#e09f5a',
      caret: '#e09f5a',
      error: '#e05a5a',
      errorExtra: '#8c3131',
    },
  },
  {
    id: 'dracula',
    name: 'Dracula',
    isDark: true,
    tokens: {
      bg: '#282a36',
      sub: '#6272a4',
      subAlt: '#21222c',
      text: '#f8f8f2',
      main: '#bd93f9',
      caret: '#ff79c6',
      error: '#ff5555',
      errorExtra: '#a82c2c',
    },
  },
  {
    id: 'nord',
    name: 'Nord',
    isDark: true,
    tokens: {
      bg: '#242933',
      sub: '#616e88',
      subAlt: '#1e222a',
      text: '#eceff4',
      main: '#88c0d0',
      caret: '#88c0d0',
      error: '#bf616a',
      errorExtra: '#793e44',
    },
  },
  {
    id: 'catppuccin_mocha',
    name: 'Catppuccin Mocha',
    isDark: true,
    tokens: {
      bg: '#1e1e2e',
      sub: '#6c7086',
      subAlt: '#181825',
      text: '#cdd6f4',
      main: '#cba6f7',
      caret: '#f5e0dc',
      error: '#f38ba8',
      errorExtra: '#a64d68',
    },
  },
  {
    id: 'botanical',
    name: 'Botanical',
    isDark: true,
    tokens: {
      bg: '#212b27',
      sub: '#567066',
      subAlt: '#1a221f',
      text: '#eaf1ed',
      main: '#7bc69f',
      caret: '#7bc69f',
      error: '#e06c75',
      errorExtra: '#8f3f46',
    },
  },
  {
    id: 'tokyo_night',
    name: 'Tokyo Night',
    isDark: true,
    tokens: {
      bg: '#1a1b26',
      sub: '#565f89',
      subAlt: '#16161e',
      text: '#c0caf5',
      main: '#7aa2f7',
      caret: '#bb9af7',
      error: '#f7768e',
      errorExtra: '#9e3e52',
    },
  },
  {
    id: 'paper_light',
    name: 'Paper Light',
    isDark: false,
    tokens: {
      bg: '#eeeeee',
      sub: '#9e9e9e',
      subAlt: '#e0e0e0',
      text: '#222222',
      main: '#d97706',
      caret: '#d97706',
      error: '#dc2626',
      errorExtra: '#991b1b',
    },
  },
  {
    id: 'solarized_light',
    name: 'Solarized Light',
    isDark: false,
    tokens: {
      bg: '#fdf6e3',
      sub: '#93a1a1',
      subAlt: '#eee8d5',
      text: '#586e75',
      main: '#268bd2',
      caret: '#d33682',
      error: '#dc322f',
      errorExtra: '#9b1c1c',
    },
  },
];

export function applyThemeTokens(themeId: string, customTokens?: Record<string, string> | null) {
  const preset = THEME_PRESETS.find((t) => t.id === themeId) ?? THEME_PRESETS[0];
  const tokens: ThemeTokens = {
    ...preset.tokens,
    ...(themeId === 'custom' && customTokens ? customTokens : {}),
  };

  const root = document.documentElement;
  root.setAttribute('data-theme', themeId);
  root.style.setProperty('--bg-color', tokens.bg);
  root.style.setProperty('--sub-color', tokens.sub);
  root.style.setProperty('--sub-alt-color', tokens.subAlt);
  root.style.setProperty('--text-color', tokens.text);
  root.style.setProperty('--main-color', tokens.main);
  root.style.setProperty('--caret-color', tokens.caret);
  root.style.setProperty('--error-color', tokens.error);
  root.style.setProperty('--error-extra-color', tokens.errorExtra);
}
