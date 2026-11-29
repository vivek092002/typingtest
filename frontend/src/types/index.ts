export type TestMode = 'time' | 'words' | 'quote' | 'zen';
export type CaretStyle = 'line' | 'block' | 'underline' | 'off';
export type SoundProfile = 'off' | 'mechanical' | 'thock' | 'soft';
export type LanguageMode = 'english' | 'code_ts' | 'code_java' | 'code_python';

export interface ThemeTokens {
  bg: string;
  sub: string;
  subAlt: string;
  text: string;
  main: string;
  caret: string;
  error: string;
  errorExtra: string;
}

export type ThemeUniverse = 'studio' | 'marvel' | 'dc';

export interface KeyboardPalette {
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

export interface ThemePreset {
  id: string;
  name: string;
  universe: ThemeUniverse;
  isDark: boolean;
  tokens: ThemeTokens;
  keyboard: KeyboardPalette;
}

export interface UserSettings {
  theme: string;
  customThemeJson: Record<string, string> | null;
  fontFamily: string;
  fontSize: number;
  caretStyle: CaretStyle;
  smoothCaret: boolean;
  soundProfile: SoundProfile;
  showLiveWpm: boolean;
  blindMode: boolean;
}

export interface UserProfile {
  id: string;
  username: string;
  email: string;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: UserProfile;
  settings: UserSettings;
}

export interface WpmSample {
  second: number;
  wpm: number;
  rawWpm: number;
  errors: number;
}

export interface KeyStatDelta {
  keyChar: string;
  hits: number;
  misses: number;
  avgLatencyMs: number;
}

export interface TestResultDto {
  id: string;
  mode: string;
  modeConfig: string;
  language: string;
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
  createdAt: string;
}

export interface SubmitResultResponse {
  result: TestResultDto;
  isNewPersonalBest: boolean;
  previousBestWpm: number | null;
}

export interface PersonalBestDto {
  mode: string;
  modeConfig: string;
  language: string;
  punctuation: boolean;
  numbers: boolean;
  wpm: number;
  accuracy: number;
  achievedAt: string;
}

export interface UserStatsDto {
  totalTests: number;
  totalTimeSeconds: number;
  averageWpm: number;
  averageAccuracy: number;
  personalBests: PersonalBestDto[];
  weakKeys: KeyStatDelta[];
}

export interface LeaderboardEntry {
  rank: number;
  username: string;
  wpm: number;
  accuracy: number;
  achievedAt: string;
}

export interface LeaderboardResponse {
  mode: string;
  modeConfig: string;
  language: string;
  entries: LeaderboardEntry[];
}
