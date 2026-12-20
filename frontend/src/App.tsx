import { useCallback, useEffect, useState } from 'react';
import {
  Clock,
  Flame,
  Gauge,
  Hash,
  Keyboard,
  LogOut,
  Palette,
  Quote,
  Sparkles,
  Target,
  Timer,
  Trophy,
  Type,
  User,
  Volume2,
} from 'lucide-react';
import { Toaster, toast } from 'sonner';
import {
  fetchMe,
  saveSettings,
  setAccessToken,
  submitTestResult,
} from './api/client';
import { AuthModal } from './components/auth/AuthModal';
import { ProfileView } from './components/auth/ProfileView';
import { ResultsScreen } from './components/results/ResultsScreen';
import { OsKeyboardLayout } from './components/typing/Keyboard3D';
import { TypingArea } from './components/typing/TypingArea';
import { CommandPalette } from './components/ui/CommandPalette';
import { LeaderboardView } from './components/ui/LeaderboardView';
import { THEME_PRESETS, applyThemeTokens } from './data/themes';
import { useSound } from './hooks/useSound';
import { supabase } from './lib/supabase';
import { CompletedTestPayload, useTypingEngine } from './hooks/useTypingEngine';
import {
  AuthResponse,
  LanguageMode,
  TestMode,
  UserProfile,
  UserSettings,
} from './types';

const SETTINGS_STORAGE_KEY = 'keyflow_settings';
const KEYBOARD_PREFS_KEY = 'keyflow_keyboard_prefs';

const DEFAULT_SETTINGS: UserSettings = {
  theme: 'obsidian_mint',
  customThemeJson: null,
  fontFamily: 'JetBrains Mono',
  fontSize: 24,
  caretStyle: 'line',
  smoothCaret: true,
  soundProfile: 'off',
  showLiveWpm: true,
  blindMode: false,
};

function loadInitialSettings(): UserSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function loadKeyboardPrefs(): { osLayout: OsKeyboardLayout; keyboardWidth: number } {
  try {
    const raw = localStorage.getItem(KEYBOARD_PREFS_KEY);
    if (!raw) return { osLayout: 'mac', keyboardWidth: 780 };
    const parsed = JSON.parse(raw);
    return {
      osLayout: parsed.osLayout === 'windows' ? 'windows' : 'mac',
      keyboardWidth:
        typeof parsed.keyboardWidth === 'number'
          ? Math.min(1150, Math.max(640, parsed.keyboardWidth))
          : 780,
    };
  } catch {
    return { osLayout: 'mac', keyboardWidth: 780 };
  }
}

const TIME_OPTIONS = ['15', '30', '60', '120'];
const WORD_OPTIONS = ['10', '25', '50', '100'];
const QUOTE_OPTIONS = ['short', 'medium', 'long'];

export function App() {
  const [view, setView] = useState<'type' | 'leaderboard' | 'profile'>('type');
  const [settings, setSettings] = useState<UserSettings>(loadInitialSettings);
  const [kbPrefs, setKbPrefs] = useState(loadKeyboardPrefs);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  const [mode, setMode] = useState<TestMode>('time');
  const [modeConfig, setModeConfig] = useState<string>('30');
  const [language, setLanguage] = useState<LanguageMode>('english');
  const [punctuation, setPunctuation] = useState(false);
  const [numbers, setNumbers] = useState(false);
  const [showKeyboard, setShowKeyboard] = useState(true);
  const [isNewPb, setIsNewPb] = useState(false);

  useEffect(() => {
    applyThemeTokens(settings.theme, settings.customThemeJson);
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem(KEYBOARD_PREFS_KEY, JSON.stringify(kbPrefs));
  }, [kbPrefs]);

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setAccessToken(session?.access_token ?? null);
    });
    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) {
        toast.error(`Could not restore your sign-in: ${error.message}`);
        return;
      }
      if (!data.session) return;
      setAccessToken(data.session.access_token);
      fetchMe()
        .then((auth) => {
          if (!active) return;
          setUser(auth.user);
          setSettings(auth.settings);
        })
        .catch(() => {
          if (active) toast.error('Could not load your account from the backend.');
        });
    });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      } else if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const updateSettings = useCallback(
    (patch: Partial<UserSettings>) => {
      setSettings((prev) => {
        const next = { ...prev, ...patch };
        if (user) {
          saveSettings(next).catch(() => {});
        }
        return next;
      });
    },
    [user]
  );

  const handleTestComplete = useCallback(
    async (payload: CompletedTestPayload) => {
      setIsNewPb(false);
      if (!user) return;
      try {
        const res = await submitTestResult({
          mode: payload.mode,
          modeConfig: payload.modeConfig,
          language: payload.language,
          punctuation: payload.punctuation,
          numbers: payload.numbers,
          wpm: payload.wpm,
          rawWpm: payload.rawWpm,
          accuracy: payload.accuracy,
          consistency: payload.consistency,
          charCorrect: payload.charCorrect,
          charIncorrect: payload.charIncorrect,
          charExtra: payload.charExtra,
          charMissed: payload.charMissed,
          durationSeconds: payload.durationSeconds,
          wpmTimeline: payload.wpmTimeline,
          keyStats: payload.keyStats,
        });
        if (res.isNewPersonalBest) {
          setIsNewPb(true);
          toast.success(`New Personal Best: ${Math.round(payload.wpm)} WPM!`);
        }
      } catch {
        // Non-blocking
      }
    },
    [user]
  );

  const { playClick, playKey } = useSound(settings.soundProfile);

  const engine = useTypingEngine({
    mode,
    modeConfig,
    language,
    punctuation,
    numbers,
    onSound: playKey,
    onComplete: handleTestComplete,
  });

  const handleAuthSuccess = (auth: AuthResponse) => {
    setUser(auth.user);
    setSettings(auth.settings);
  };

  const handleLogout = async () => {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast.error(`Could not sign out: ${error.message}`);
      return;
    }
    setAccessToken(null);
    setUser(null);
    if (view === 'profile') setView('type');
    toast.info('Signed out');
  };

  const isTypingActive = view === 'type' && engine.status === 'running';
  const activeThemeName =
    THEME_PRESETS.find((t) => t.id === settings.theme)?.name ?? settings.theme;

  const subOptions =
    mode === 'time'
      ? TIME_OPTIONS
      : mode === 'words'
        ? WORD_OPTIONS
        : mode === 'quote'
          ? QUOTE_OPTIONS
          : [];

  const remainingTime =
    mode === 'time'
      ? Math.max(0, (parseInt(modeConfig, 10) || 30) - engine.elapsedSeconds)
      : engine.elapsedSeconds;

  return (
    <div className="min-h-screen w-full flex flex-col justify-between px-3 sm:px-6 lg:px-8 py-4">
      <Toaster position="bottom-right" theme="dark" />

      {/* Top Studio Header */}
      <header
        className={`flex flex-wrap items-center justify-between gap-3 px-3 py-3 border-b-4 border-[var(--text-color)] bg-[var(--sub-alt-color)] transition-opacity duration-300 ${
          isTypingActive ? 'opacity-25 pointer-events-none' : 'opacity-100'
        }`}
      >
        <div className="flex items-center gap-4 sm:gap-6">
          <button
            onClick={() => setView('type')}
            className="flex items-center gap-2.5 text-lg sm:text-xl font-bold tracking-tight text-[var(--text-color)] cursor-pointer"
          >
            <span className="p-1.5 rounded-lg bg-[var(--main-color)] text-[var(--bg-color)]">
              <Keyboard className="w-5 h-5" />
            </span>
            <span>KEYFLOW</span>
          </button>

          <nav className="flex items-center gap-1.5 text-xs">
            <button
              onClick={() => setView('type')}
              className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                view === 'type'
                  ? 'text-[var(--main-color)] bg-[var(--sub-alt-color)] font-semibold'
                  : 'text-[var(--sub-color)] hover:text-[var(--text-color)]'
              }`}
            >
              cockpit
            </button>
            <button
              onClick={() => setView('leaderboard')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                view === 'leaderboard'
                  ? 'text-[var(--main-color)] bg-[var(--sub-alt-color)] font-semibold'
                  : 'text-[var(--sub-color)] hover:text-[var(--text-color)]'
              }`}
            >
              <Trophy className="w-3.5 h-3.5" /> leaderboard
            </button>
          </nav>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button
            onClick={() => setShowKeyboard((k) => !k)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer ${
              showKeyboard
                ? 'text-[var(--main-color)] bg-[var(--sub-alt-color)]'
                : 'text-[var(--sub-color)] hover:text-[var(--text-color)]'
            }`}
          >
            <Keyboard className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">3d deck</span>
          </button>

          <button
            onClick={() => setPaletteOpen(true)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[var(--sub-alt-color)] text-[var(--text-color)] hover:text-[var(--main-color)] transition-colors cursor-pointer"
            title="Command Palette (Esc)"
          >
            <Palette className="w-3.5 h-3.5 text-[var(--main-color)]" />
            <span className="hidden sm:inline">{activeThemeName}</span>
          </button>

          {user ? (
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setView('profile')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  view === 'profile'
                    ? 'text-[var(--main-color)] bg-[var(--sub-alt-color)]'
                    : 'text-[var(--text-color)] hover:text-[var(--main-color)]'
                }`}
              >
                <User className="w-3.5 h-3.5" />
                <span>{user.username}</span>
              </button>
              <button
                onClick={handleLogout}
                title="Sign out"
                className="p-1.5 rounded-lg text-[var(--sub-color)] hover:text-[var(--error-color)] transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setAuthModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--main-color)] text-[var(--bg-color)] font-semibold hover:opacity-90 transition-opacity cursor-pointer"
            >
              <User className="w-3.5 h-3.5" /> sign in
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 py-5 flex flex-col justify-center">
        <h1 className="sr-only">Typing test</h1>
        {view === 'type' && (
          <div className="w-full grid grid-cols-1 lg:grid-cols-[270px_1fr] gap-5 items-start">
            {/* Left Bento Telemetry & Controls Sidebar (Responsive top strip on mobile/tablet) */}
            <aside className="w-full flex flex-col gap-3">
              {/* Live Telemetry Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2.5 tabular-nums">
                <div className="p-3.5 rounded-xl bg-[var(--sub-alt-color)] border border-[var(--sub-color)]/25 flex flex-col justify-between">
                  <span className="text-[11px] uppercase tracking-wider text-[var(--sub-color)] flex items-center gap-1.5">
                    <Timer className="w-3.5 h-3.5 text-[var(--main-color)]" />
                    {mode === 'time' ? 'remaining' : mode === 'words' || mode === 'quote' ? 'words' : 'elapsed'}
                  </span>
                  <span className="text-2xl sm:text-3xl font-bold text-[var(--main-color)] mt-1">
                    {mode === 'time'
                      ? `${remainingTime}s`
                      : mode === 'words' || mode === 'quote'
                        ? `${engine.activeWordIndex}/${engine.words.length}`
                        : `${engine.elapsedSeconds}s`}
                  </span>
                </div>

                <div className="p-3.5 rounded-xl bg-[var(--sub-alt-color)] border border-[var(--sub-color)]/25 flex flex-col justify-between">
                  <span className="text-[11px] uppercase tracking-wider text-[var(--sub-color)] flex items-center gap-1.5">
                    <Gauge className="w-3.5 h-3.5 text-[var(--main-color)]" /> speed
                  </span>
                  <span className="text-2xl sm:text-3xl font-bold text-[var(--text-color)] mt-1">
                    {engine.status === 'running' ? engine.liveWpm : engine.completedPayload ? Math.round(engine.completedPayload.wpm) : 0}
                    <span className="text-xs font-normal text-[var(--sub-color)] ml-1">wpm</span>
                  </span>
                </div>

                <div className="p-3.5 rounded-xl bg-[var(--sub-alt-color)] border border-[var(--sub-color)]/25 flex flex-col justify-between">
                  <span className="text-[11px] uppercase tracking-wider text-[var(--sub-color)] flex items-center gap-1.5">
                    <Target className="w-3.5 h-3.5 text-[var(--main-color)]" /> accuracy
                  </span>
                  <span className="text-2xl sm:text-3xl font-bold text-[var(--text-color)] mt-1">
                    {engine.liveAccuracy}%
                  </span>
                </div>

                <div className="p-3.5 rounded-xl bg-[var(--sub-alt-color)] border border-[var(--sub-color)]/25 flex flex-col justify-between">
                  <span className="text-[11px] uppercase tracking-wider text-[var(--sub-color)] flex items-center gap-1.5">
                    <Flame className="w-3.5 h-3.5 text-[var(--main-color)]" /> streak
                  </span>
                  <span className="text-2xl sm:text-3xl font-bold text-[var(--main-color)] mt-1">
                    {engine.streak}x
                  </span>
                </div>
              </div>
              <div className="flex min-w-0 flex-col justify-between lg:py-2">
                <span className="text-[10px] uppercase tracking-wider text-[var(--sub-color)] flex items-center gap-1.5">
                  <Target className="w-3.5 h-3.5 text-[var(--main-color)]" /> accuracy
                </span>
                <span className="text-xl sm:text-2xl font-bold text-[var(--main-color)] mt-1">
                  {engine.liveAccuracy}%
                </span>
              </div>
              </div>
            </div>

            {/* Telemetry and controls move beside the keyboard on desktop */}
            <aside className="w-full flex flex-col gap-3 lg:order-3">
              {/* Mode & Language Controls Card */}
              <div
                className={`p-3.5 rounded-xl bg-[var(--sub-alt-color)]/80 border border-[var(--sub-color)]/20 flex flex-col gap-3 text-xs transition-opacity duration-300 ${
                  isTypingActive ? 'opacity-20 pointer-events-none' : 'opacity-100'
                }`}
              >
                <div className="grid grid-cols-4 lg:grid-cols-2 gap-1.5">
                  {[
                    { id: 'time' as const, cfg: '30', icon: Clock },
                    { id: 'words' as const, cfg: '25', icon: Type },
                    { id: 'quote' as const, cfg: 'medium', icon: Quote },
                    { id: 'zen' as const, cfg: 'zen', icon: Sparkles },
                  ].map((item) => {
                    const Icon = item.icon;
                    const active = mode === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          setMode(item.id);
                          setModeConfig(item.cfg);
                        }}
                        className={`inline-flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg transition-colors cursor-pointer ${
                          active
                            ? 'bg-[var(--main-color)] text-[var(--bg-color)] font-semibold'
                            : 'bg-[var(--bg-color)] text-[var(--sub-color)] hover:text-[var(--text-color)]'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{item.id}</span>
                      </button>
                    );
                  })}
                </div>

                {subOptions.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {subOptions.map((opt) => (
                      <button
                        key={opt}
                        onClick={() => setModeConfig(opt)}
                        className={`flex-1 py-1 px-2 rounded-md tabular-nums transition-colors cursor-pointer ${
                          modeConfig === opt
                            ? 'bg-[var(--main-color)]/20 text-[var(--main-color)] border border-[var(--main-color)]/50 font-semibold'
                            : 'bg-[var(--bg-color)] text-[var(--sub-color)] hover:text-[var(--text-color)]'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[var(--sub-color)]/15">
                  {(mode === 'time' || mode === 'words') && (
                    <div className="flex gap-1.5">
                      <button
                        onClick={() => setPunctuation((p) => !p)}
                        className={`px-2 py-1 rounded-md cursor-pointer ${
                          punctuation
                            ? 'bg-[var(--main-color)]/20 text-[var(--main-color)] font-semibold'
                            : 'bg-[var(--bg-color)] text-[var(--sub-color)]'
                        }`}
                      >
                        @ punct
                      </button>
                      <button
                        onClick={() => setNumbers((n) => !n)}
                        className={`px-2 py-1 rounded-md cursor-pointer ${
                          numbers
                            ? 'bg-[var(--main-color)]/20 text-[var(--main-color)] font-semibold'
                            : 'bg-[var(--bg-color)] text-[var(--sub-color)]'
                        }`}
                      >
                        # num
                      </button>
                    </div>
                  )}

                  {mode !== 'quote' && (
                    <div className="inline-flex items-center gap-1 bg-[var(--bg-color)] px-2 py-1 rounded-md text-[var(--text-color)]">
                      <Hash className="w-3 h-3 text-[var(--main-color)]" />
                      <select
                        aria-label="Typing language"
                        value={language}
                        onChange={(e) => setLanguage(e.target.value as LanguageMode)}
                        className="bg-transparent focus:outline-none cursor-pointer text-xs"
                      >
                        <option value="english" className="bg-[var(--sub-alt-color)]">english</option>
                        <option value="code_ts" className="bg-[var(--sub-alt-color)]">typescript</option>
                        <option value="code_java" className="bg-[var(--sub-alt-color)]">java</option>
                        <option value="code_python" className="bg-[var(--sub-alt-color)]">python</option>
                      </select>
                    </div>
                  )}
                </div>

                {/* Font Style & Size Controls */}
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--sub-color)]/15">
                  <select
                    aria-label="Typing font"
                    value={settings.fontFamily}
                    onChange={(e) => updateSettings({ fontFamily: e.target.value })}
                    className="bg-[var(--bg-color)] px-2 py-1 rounded-md text-[var(--text-color)] focus:outline-none cursor-pointer text-xs flex-1"
                  >
                    <option value="JetBrains Mono" className="bg-[var(--sub-alt-color)]">JetBrains Mono</option>
                    <option value="Fira Code" className="bg-[var(--sub-alt-color)]">Fira Code</option>
                    <option value="Roboto Mono" className="bg-[var(--sub-alt-color)]">Roboto Mono</option>
                  </select>
                  <div className="flex gap-1 bg-[var(--bg-color)] p-0.5 rounded-md">
                    {[
                      { label: 'S', size: 20 },
                      { label: 'M', size: 24 },
                      { label: 'L', size: 28 },
                    ].map((opt) => (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => updateSettings({ fontSize: opt.size })}
                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold cursor-pointer ${
                          settings.fontSize === opt.size
                            ? 'bg-[var(--main-color)] text-[var(--bg-color)]'
                            : 'text-[var(--sub-color)] hover:text-[var(--text-color)]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Interactive Sound Profile Switcher */}
                <div className="flex items-center justify-between gap-1.5 pt-2 border-t border-[var(--sub-color)]/15">
                  <span className="inline-flex items-center gap-1 text-[11px] text-[var(--sub-color)]">
                    <Volume2 className="w-3.5 h-3.5 text-[var(--main-color)]" />
                  </span>
                  <div className="flex flex-1 gap-1 bg-[var(--bg-color)] p-0.5 rounded-md">
                    {(['off', 'mechanical', 'thock', 'soft'] as const).map((sp) => (
                      <button
                        key={sp}
                        type="button"
                        onClick={() => updateSettings({ soundProfile: sp })}
                        className={`flex-1 py-0.5 rounded text-[10px] font-semibold capitalize cursor-pointer ${
                          settings.soundProfile === sp
                            ? 'bg-[var(--main-color)] text-[var(--bg-color)]'
                            : 'text-[var(--sub-color)] hover:text-[var(--text-color)]'
                        }`}
                      >
                        {sp === 'mechanical' ? 'mech' : sp}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </aside>

            {/* Right Main Typing Stage + Full-Width 3D Keyboard */}
            <section className="w-full min-w-0 lg:order-2">
              {engine.status === 'finished' && engine.completedPayload ? (
                <ResultsScreen
                  payload={engine.completedPayload}
                  isNewPb={isNewPb}
                  onNextTest={engine.restartTest}
                  onRepeatTest={engine.repeatTest}
                  onPracticeMissed={engine.practiceMissed}
                />
              ) : (
                <TypingArea
                  words={engine.words}
                  typedWords={engine.typedWords}
                  activeWordIndex={engine.activeWordIndex}
                  status={engine.status}
                  mode={mode}
                  modeConfig={modeConfig}
                  elapsedSeconds={engine.elapsedSeconds}
                  nextExpectedChar={engine.nextExpectedChar}
                  lastKeyFeedback={engine.lastKeyFeedback}
                  capsLock={engine.capsLock}
                  fontSize={settings.fontSize}
                  fontFamily={settings.fontFamily}
                  caretStyle={settings.caretStyle}
                  smoothCaret={settings.smoothCaret}
                  blindMode={settings.blindMode}
                  showKeyboard={showKeyboard}
                  osLayout={kbPrefs.osLayout}
                  themeId={settings.theme}
                  keyboardWidth={kbPrefs.keyboardWidth}
                  onOsLayoutChange={(osLayout) => setKbPrefs((p) => ({ ...p, osLayout }))}
                  onThemeChange={(theme) => updateSettings({ theme })}
                  onKeyboardWidthChange={(keyboardWidth) =>
                    setKbPrefs((p) => ({ ...p, keyboardWidth }))
                  }
                  onVirtualKeyPress={engine.processVirtualKey}
                  onKeyDown={engine.handleKeyDown}
                  onRestart={engine.restartTest}
                  onFinishZen={engine.finishZen}
                />
              )}
            </section>
          </div>
        )}

        {view === 'leaderboard' && <LeaderboardView />}
        {view === 'profile' && user && <ProfileView user={user} />}
      </main>

      {/* Footer */}
      <footer
        className={`flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--sub-color)]/15 text-[11px] text-[var(--sub-color)] transition-opacity duration-300 ${
          isTypingActive ? 'opacity-20 pointer-events-none' : 'opacity-100'
        }`}
      >
        <span>keyflow studio · tab reset · esc command palette</span>
        <span>spring boot + postgresql + react</span>
      </footer>

      <AuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={handleAuthSuccess}
      />

      <CommandPalette
        open={paletteOpen}
        onOpenChange={setPaletteOpen}
        settings={settings}
        onUpdateSettings={updateSettings}
      />
    </div>
  );
}

export default App;
