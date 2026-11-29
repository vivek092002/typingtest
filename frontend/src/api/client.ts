import axios from 'axios';
import {
  AuthResponse,
  KeyStatDelta,
  LeaderboardResponse,
  SubmitResultResponse,
  TestResultDto,
  UserProfile,
  UserSettings,
  UserStatsDto,
  WpmSample,
} from '../types';

const TOKEN_KEY = 'keyflow_jwt';

export const apiClient = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export async function registerUser(payload: {
  username: string;
  email: string;
  password: string;
}): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse>('/auth/register', payload);
  return data;
}

export async function loginUser(payload: {
  emailOrUsername: string;
  password: string;
}): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse>('/auth/login', payload);
  return data;
}

export async function fetchMe(): Promise<UserProfile> {
  const { data } = await apiClient.get<UserProfile>('/auth/me');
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
