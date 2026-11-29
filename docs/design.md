# System Design & Architecture

## 1. Tech Stack
- **Frontend (`frontend/`)**: React + TypeScript + Vite + Tailwind CSS + CSS Custom Properties + `lucide-react` + Web Audio API.
- **Backend (`backend/`)**: Spring Boot 3 (Java 21) — Web, Security (JWT + BCrypt), Data JPA, Bean Validation, Flyway.
- **Database**: PostgreSQL 16 (managed locally via `docker-compose.yml`).

---

## 2. Monorepo Layout
```text
typingwebsite/
├── docs/                       # Project documentation (prd, design, phases, rules, memory)
├── docker-compose.yml          # PostgreSQL 16 service
├── frontend/                   # Vite + React + TypeScript
│   └── src/
│       ├── api/                # Typed HTTP client for auth, settings, results, leaderboard
│       ├── components/
│       │   ├── typing/         # TypingArea, Word, Caret, LiveStats, ModeBar
│       │   ├── results/        # ResultsScreen, WpmChart, CharBreakdown
│       │   ├── auth/           # LoginModal, RegisterModal, ProfileView
│       │   └── ui/             # CommandPalette, ThemePicker, Navbar
│       ├── hooks/              # useTypingEngine, useCaret, useSound, useAuth
│       ├── data/               # Word lists, quotes, theme tokens
│       └── lib/                # metrics.ts, wordGenerator.ts
└── backend/                    # Spring Boot 3
    └── src/main/
        ├── java/com/typing/
        │   ├── config/         # SecurityConfig, CorsConfig, JwtAuthFilter
        │   ├── controller/     # AuthController, SettingsController, ResultController, LeaderboardController
        │   ├── dto/            # Java records for requests/responses
        │   ├── entity/         # User, UserSettings, TestResult, PersonalBest, KeystrokeStat
        │   ├── repository/     # Spring Data JPA repositories
        │   └── service/        # Business logic & JWT/validation services
        └── resources/
            ├── application.yml
            └── db/migration/   # Flyway SQL migrations (V1__init_schema.sql)
```

---

## 3. Data Table Connections (PostgreSQL Schema & ER Relationships)

### Entity-Relationship Overview
```text
users (1) ─────────── (1) user_settings      [PK/FK user_id -> users.id, ON DELETE CASCADE]
  │
  ├── (1) ─────────── (*) test_results       [FK user_id -> users.id, ON DELETE CASCADE]
  │                         │
  │                         └── (1) ── (0..1) personal_bests [FK best_result_id -> test_results.id]
  │
  ├── (1) ─────────── (*) personal_bests     [FK user_id -> users.id, ON DELETE CASCADE]
  │
  └── (1) ─────────── (*) key_analytics      [FK user_id -> users.id, ON DELETE CASCADE]
```

### Table Definitions & Indexes

1. **`users`**
   - `id` (`UUID`, PK)
   - `username` (`VARCHAR(32)`, UNIQUE, NOT NULL)
   - `email` (`VARCHAR(255)`, UNIQUE, NOT NULL)
   - `password_hash` (`VARCHAR(255)`, NOT NULL — BCrypt)
   - `created_at` (`TIMESTAMPTZ`, NOT NULL, DEFAULT `NOW()`)

2. **`user_settings`** *(1-to-1 with `users`)*
   - `user_id` (`UUID`, PK, FK → `users.id` ON DELETE CASCADE)
   - `theme` (`VARCHAR(50)`, NOT NULL, DEFAULT `'serika_dark'`)
   - `custom_theme_json` (`JSONB`, NULL — stores user-created custom palette tokens)
   - `font_family` (`VARCHAR(50)`, NOT NULL, DEFAULT `'JetBrains Mono'`)
   - `font_size` (`INT`, NOT NULL, DEFAULT `24`)
   - `caret_style` (`VARCHAR(20)`, NOT NULL, DEFAULT `'line'`)
   - `smooth_caret` (`BOOLEAN`, NOT NULL, DEFAULT `true`)
   - `sound_profile` (`VARCHAR(30)`, NOT NULL, DEFAULT `'off'`)
   - `show_live_wpm` (`BOOLEAN`, NOT NULL, DEFAULT `true`)
   - `blind_mode` (`BOOLEAN`, NOT NULL, DEFAULT `false`)
   - `updated_at` (`TIMESTAMPTZ`, NOT NULL, DEFAULT `NOW()`)

3. **`test_results`** *(1-to-Many with `users`)*
   - `id` (`UUID`, PK)
   - `user_id` (`UUID`, FK → `users.id` ON DELETE CASCADE)
   - `mode` (`VARCHAR(20)`, NOT NULL — `time`, `words`, `quote`, `zen`)
   - `mode_config` (`VARCHAR(20)`, NOT NULL — `15`, `30`, `60`, `120`, `10`, `25`, `50`, `100`, `short`, `medium`, `long`)
   - `language` (`VARCHAR(30)`, NOT NULL, DEFAULT `'english'`)
   - `punctuation` (`BOOLEAN`, NOT NULL, DEFAULT `false`)
   - `numbers` (`BOOLEAN`, NOT NULL, DEFAULT `false`)
   - `wpm` (`NUMERIC(6,2)`, NOT NULL)
   - `raw_wpm` (`NUMERIC(6,2)`, NOT NULL)
   - `accuracy` (`NUMERIC(5,2)`, NOT NULL)
   - `consistency` (`NUMERIC(5,2)`, NOT NULL)
   - `char_correct`, `char_incorrect`, `char_extra`, `char_missed` (`INT`, NOT NULL)
   - `duration_seconds` (`INT`, NOT NULL)
   - `wpm_timeline` (`JSONB`, NULL — per-second `{ second, wpm, rawWpm, errors }[]` for chart replay)
   - `created_at` (`TIMESTAMPTZ`, NOT NULL, DEFAULT `NOW()`)
   - **Indexes**: `(user_id, created_at DESC)` for fast paginated profile history.

4. **`personal_bests`** *(1-to-Many with `users`, links to `test_results`)*
   - `id` (`UUID`, PK)
   - `user_id` (`UUID`, FK → `users.id` ON DELETE CASCADE)
   - `mode`, `mode_config`, `language`, `punctuation`, `numbers`
   - `wpm` (`NUMERIC(6,2)`, NOT NULL)
   - `accuracy` (`NUMERIC(5,2)`, NOT NULL)
   - `best_result_id` (`UUID`, FK → `test_results.id` ON DELETE SET NULL)
   - `achieved_at` (`TIMESTAMPTZ`, NOT NULL)
   - **Unique Constraint**: `(user_id, mode, mode_config, language, punctuation, numbers)`
   - **Index**: `(mode, mode_config, language, punctuation, numbers, wpm DESC)` for instant leaderboard queries without scanning `test_results`.

5. **`key_analytics`** *(1-to-Many with `users` — aggregated weak-key tracking)*
   - `user_id` (`UUID`, FK → `users.id` ON DELETE CASCADE)
   - `key_char` (`CHAR(1)`, NOT NULL)
   - `total_hits` (`INT`, NOT NULL, DEFAULT `0`)
   - `total_misses` (`INT`, NOT NULL, DEFAULT `0`)
   - `avg_latency_ms` (`NUMERIC(6,2)`, NOT NULL, DEFAULT `0`)
   - **Primary Key**: `(user_id, key_char)`

---

## 4. Competitor Feature Comparison & What We Can Add

| Platform | Core Strengths | What We Can Add / Combine |
|---|---|---|
| **Monkeytype** | Minimalist UI, smooth caret, themes, command palette, `Tab+Enter` restart, WPM timeline | Keep the ultra-clean focus-first typing area, smooth caret, and CSS-token theme engine |
| **Keybr** | Adaptive weak-key training & per-letter confidence metrics | **Adaptive Weak-Key Practice**: use `key_analytics` to generate custom word drills targeting the user's slowest/most-missed keys |
| **10FastFingers** | Quick 60s benchmarks & simple global leaderboards | **Daily Challenge & Global Leaderboards**: shared daily seed so everyone types the exact same word sequence |
| **TypeRacer** | Quotes & competitive pacing | **Ghost / Pace Caret + Replay**: race against your own Personal Best ghost caret (or target WPM) using saved `wpm_timeline` |
| **Developer-Specific** | Code syntax typing | **Code Snippet Mode**: TypeScript, Java, SQL, Python keywords & realistic code blocks with symbol/bracket focus |

---

## 5. Backend Connections & DTO Contracts (Spring Boot)

### Request Flow
```text
React Client (JWT Bearer)
   │
   ▼
JwtAuthFilter (validates JWT, sets SecurityContext)
   │
   ▼
Controller (@Valid DTO) ──► Service (Business Logic, Sanity Checks, @Transactional) ──► JPA Repository ──► PostgreSQL
```

### Java `record` DTOs

1. **Auth DTOs (`com.typing.dto.auth`)**
   - `RegisterRequest(String username, String email, String password)` — `@NotBlank`, `@Email`, `@Size(min=8)`
   - `LoginRequest(String emailOrUsername, String password)`
   - `UserProfileDto(UUID id, String username, String email, Instant createdAt)`
   - `AuthResponse(String token, UserProfileDto user, UserSettingsDto settings)`

2. **Settings DTOs (`com.typing.dto.settings`)**
   - `UserSettingsDto(String theme, Map<String, String> customThemeJson, String fontFamily, int fontSize, String caretStyle, boolean smoothCaret, String soundProfile, boolean showLiveWpm, boolean blindMode)`

3. **Result & Analytics DTOs (`com.typing.dto.results`)**
   - `WpmSampleDto(int second, double wpm, double rawWpm, int errors)`
   - `KeyStatDeltaDto(char keyChar, int hits, int misses, double avgLatencyMs)`
   - `SubmitResultRequest(String mode, String modeConfig, String language, boolean punctuation, boolean numbers, BigDecimal wpm, BigDecimal rawWpm, BigDecimal accuracy, BigDecimal consistency, int charCorrect, int charIncorrect, int charExtra, int charMissed, int durationSeconds, List<WpmSampleDto> wpmTimeline, List<KeyStatDeltaDto> keyStats)`
   - `SubmitResultResponse(TestResultDto result, boolean isNewPersonalBest, BigDecimal previousBestWpm)`
   - `TestResultDto(UUID id, String mode, String modeConfig, String language, boolean punctuation, boolean numbers, BigDecimal wpm, BigDecimal rawWpm, BigDecimal accuracy, BigDecimal consistency, int charCorrect, int charIncorrect, int charExtra, int charMissed, int durationSeconds, List<WpmSampleDto> wpmTimeline, Instant createdAt)`
   - `UserStatsDto(long totalTests, long totalTimeSeconds, BigDecimal averageWpm, BigDecimal averageAccuracy, List<PersonalBestDto> personalBests, List<KeyStatDeltaDto> weakKeys)`

4. **Leaderboard DTOs (`com.typing.dto.leaderboard`)**
   - `LeaderboardEntryDto(int rank, String username, BigDecimal wpm, BigDecimal accuracy, Instant achievedAt)`
   - `LeaderboardResponse(String mode, String modeConfig, String language, List<LeaderboardEntryDto> entries)`

---

## 6. Theme-Based Switching Architecture

- **CSS Custom Properties**: All UI components reference semantic tokens (`--bg-color`, `--sub-color`, `--sub-alt-color`, `--text-color`, `--main-color`, `--caret-color`, `--error-color`, `--error-extra-color`).
- **Instant Switching**: Setting `document.documentElement.setAttribute('data-theme', themeId)` or injecting CSS variables on `:root` updates the entire app in `<1ms` with zero React re-renders.
- **Built-in Presets**: *Serika Dark*, *Dracula*, *Nord*, *Catppuccin Mocha*, *Botanical*, *Tokyo Night*, *Paper Light*, *Solarized Light*.
- **Custom Theme Builder**: Users can tweak the 8 semantic color tokens live and save them to `custom_theme_json` in `user_settings` (or `localStorage` for guests).
- **Persistence Flow**:
  - Guest: saved immediately in `localStorage`.
  - Authenticated: applied immediately in UI + debounced `PUT /api/settings` to PostgreSQL; loaded on login via `AuthResponse`.

---

## 7. Low-Latency Typing Architecture (<16ms Keystroke-to-Paint)

1. **Isolated Active-Word Rendering**:
   - Completed and upcoming `Word` components are wrapped in `React.memo`.
   - On each keystroke, only the **active word** (and its character spans) re-renders—never the entire 50–200 word list.
2. **Zero-Overhead Keystroke Capture**:
   - A hidden `<input>` (or `onKeyDown` handler) updates a mutable ref/typed buffer and triggers minimal state for the active word.
   - Per-second WPM sampling runs on a `1000ms` interval, decoupled from individual keystroke renders.
3. **GPU-Accelerated Smooth Caret**:
   - Measure the active letter's `offsetLeft` / `offsetTop` inside `requestAnimationFrame` and move the caret with CSS `transform: translate3d(x, y, 0)` (compositor-only, no layout reflow).
4. **Zero-Latency Audio**:
   - Pre-decode short mechanical/thock/soft keystroke sound buffers into `AudioContext` on first user interaction; play via `AudioBufferSourceNode` (`<2ms` latency, no `<audio>` element lag).
5. **Deferred Network I/O**:
   - Zero network requests occur during an active typing test. `POST /api/results` is fired asynchronously only after the test completes.

---

## 8. Attractive UI Guidelines, Datasets & Frontend Libraries

### UI/UX Polish
- **Focus Mode**: Fade out navbar, mode bar, and footer (`opacity: 0.15` or `0`) on the first keystroke; fade back in on test end or mouse movement.
- **Blur & Caps Lock Guards**: Show a subtle `Caps Lock` pill and a click-to-focus blur overlay when the typing area loses focus.
- **Typography**: Use self-hosted monospace fonts (`JetBrains Mono`, `Fira Code`, `Roboto Mono`) with `line-height: 1.7`, `letter-spacing: 0.02em`, and `tabular-nums` for live WPM/timers.
- **Optional Live Keymap**: Minimal on-screen keyboard below the typing area that highlights pressed keys in real time.

### Datasets (`frontend/src/data/`)
- **Word Lists**: `english_200.json`, `english_1k.json`, `english_5k.json`, plus `code_typescript.json`, `code_java.json`, `code_python.json`, `code_sql.json`.
- **Quotes (`quotes.json`)**: Curated quotes tagged by length (`short`, `medium`, `long`) with `text` and `source`.
- **Audio (`public/sounds/` or Web Audio synth)**: Mechanical, Thocky, Creamy, and Error sound profiles.

### Recommended Frontend Libraries
- **Icons**: `lucide-react`
- **Command Palette**: `cmdk` (`Esc` / `Cmd+K` quick switcher)
- **Animations**: `framer-motion` (ResultsScreen, modals, mode pill transitions)
- **Charts**: `recharts` or `react-chartjs-2` (WPM + Raw WPM + Error markers)
- **Fonts**: `@fontsource/jetbrains-mono`, `@fontsource/fira-code`, `@fontsource/roboto-mono`
- **Toasts**: `sonner` ("New Personal Best!", "Settings Saved")
- **API & Caching**: `@tanstack/react-query` + `axios`

