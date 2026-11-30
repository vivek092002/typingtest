import axios from 'axios';
import {
  AuthResponse,
  KeyStatDelta,
  LeaderboardResponse,
  SubmitResultResponse,
  TestResultDto,
  UserSettings,
  UserStatsDto,
  WpmSample,
} from '../types';

let accessToken: string | null = null;

export const apiClient = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export async function fetchMe(): Promise<AuthResponse> {
  const { data } = await apiClient.get<AuthResponse>('/auth/me');
  return data;
}

export async function fetchSettings(): Promise<UserSettings> {
  const { data } = await apiClient.get<UserSettings>('/settings');
  return data;
}

export async function saveSettings(settings: UserSettings): Promise<UserSettings> {
  const { data } = await apiClient.put<UserSettings>('/settings', settings);
  return data;
}

export async function submitTestResult(payload: {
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
  keyStats: KeyStatDelta[];
}): Promise<SubmitResultResponse> {
  const { data } = await apiClient.post<SubmitResultResponse>('/results', payload);
  return data;
}

export async function fetchStats(): Promise<UserStatsDto> {
  const { data } = await apiClient.get<UserStatsDto>('/results/stats');
  return data;
}

export async function fetchHistory(page = 0, size = 15): Promise<{
  content: TestResultDto[];
  totalPages: number;
  number: number;
}> {
  const { data } = await apiClient.get('/results/history', { params: { page, size } });
  return data;
}

export async function fetchLeaderboard(params: {
  mode: string;
  modeConfig: string;
  language: string;
}): Promise<LeaderboardResponse> {
  const { data } = await apiClient.get<LeaderboardResponse>('/leaderboard', { params });
  return data;
}
