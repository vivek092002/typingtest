export interface MarvelKeyboardTheme {
  id: string;
  name: string;
  subtitle: string;
  chassisBg: string;
  chassisBorder: string;
  alphaBg: string;
  alphaSkirt: string;
  alphaText: string;
  modBg: string;
  modSkirt: string;
  modText: string;
  accentBg: string;
  accentSkirt: string;
  accentText: string;
  glowColor: string;
}

export const MARVEL_KEYBOARD_THEMES: MarvelKeyboardTheme[] = [
  {
    id: 'iron_man',
    name: 'Iron Man',
    subtitle: 'Mark LXXXV',
    chassisBg: '#2a090d',
    chassisBorder: '#d4af37',
    alphaBg: '#991b1b',
    alphaSkirt: '#5c0b0b',
    alphaText: '#fef08a',
    modBg: '#d4af37',
    modSkirt: '#8a6d14',
    modText: '#1f0709',
    accentBg: '#06b6d4',
    accentSkirt: '#0e7490',
    accentText: '#ecfeff',
    glowColor: '#38bdf8',
  },
  {
    id: 'captain_america',
    name: 'Captain America',
    subtitle: 'First Avenger',
    chassisBg: '#0f172a',
    chassisBorder: '#3b82f6',
    alphaBg: '#1d4ed8',
    alphaSkirt: '#1e3a8a',
    alphaText: '#f8fafc',
    modBg: '#e2e8f0',
    modSkirt: '#94a3b8',
    modText: '#0f172a',
    accentBg: '#dc2626',
    accentSkirt: '#7f1d1d',
    accentText: '#ffffff',
    glowColor: '#60a5fa',
  },
  {
    id: 'spider_man',
    name: 'Spider-Man',
    subtitle: 'Web Slinger',
    chassisBg: '#111827',
    chassisBorder: '#ef4444',
    alphaBg: '#dc2626',
    alphaSkirt: '#7f1d1d',
    alphaText: '#ffffff',
    modBg: '#1e3a8a',
    modSkirt: '#0f172a',
    modText: '#93c5fd',
    accentBg: '#facc15',
    accentSkirt: '#a16207',
    accentText: '#111827',
    glowColor: '#ef4444',
  },
  {
    id: 'black_panther',
    name: 'Black Panther',
    subtitle: 'Vibranium',
    chassisBg: '#09090b',
    chassisBorder: '#9333ea',
    alphaBg: '#18181b',
    alphaSkirt: '#09090b',
    alphaText: '#e9d5ff',
    modBg: '#581c87',
    modSkirt: '#3b0764',
    modText: '#f3e8ff',
    accentBg: '#a855f7',
    accentSkirt: '#6b21a8',
    accentText: '#ffffff',
    glowColor: '#c084fc',
  },
  {
    id: 'hulk',
    name: 'Hulk',
    subtitle: 'Gamma Smash',
    chassisBg: '#142615',
    chassisBorder: '#22c55e',
    alphaBg: '#16a34a',
    alphaSkirt: '#14532d',
    alphaText: '#f0fdf4',
    modBg: '#6b21a8',
    modSkirt: '#3b0764',
    modText: '#f3e8ff',
    accentBg: '#84cc16',
    accentSkirt: '#3f6212',
    accentText: '#052e16',
    glowColor: '#4ade80',
  },
  {
    id: 'thor',
    name: 'Thor',
    subtitle: 'Stormbreaker',
    chassisBg: '#111927',
    chassisBorder: '#38bdf8',
    alphaBg: '#334155',
    alphaSkirt: '#0f172a',
    alphaText: '#e0f2fe',
    modBg: '#b91c1c',
    modSkirt: '#7f1d1d',
    modText: '#fef2f2',
    accentBg: '#eab308',
    accentSkirt: '#854d0e',
    accentText: '#0f172a',
    glowColor: '#38bdf8',
  },
];
