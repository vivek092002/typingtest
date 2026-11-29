# Implementation Phases

## Phase 1: Infrastructure & Backend Foundation
- [x] Create `docker-compose.yml` for PostgreSQL 16.
- [x] Scaffold Spring Boot 3 project (`backend/`) with Web, Security, JPA, Validation, PostgreSQL, and Flyway.
- [x] Write `V1__init_schema.sql` (`users`, `user_settings`, `test_results`, `personal_bests`, `key_analytics`).
- [x] Implement JWT authentication (`AuthController`, `JwtService`, `JwtAuthFilter`, `SecurityConfig` with CORS).
- [x] Implement `SettingsController`, `ResultController` (with server-side sanity checks & PB updates), and `LeaderboardController`.

## Phase 2: Core React Typing Engine & Minimalist UI
- [x] Scaffold Vite + React + TypeScript + Tailwind CSS (`frontend/`) with `lucide-react`, `@fontsource/*`, `recharts`, `framer-motion`, `sonner`, and `cmdk`.
- [x] Add core datasets (`english_200.json`, `code_keywords.json`, `quotes.json`).
- [x] Implement `useTypingEngine` hook (word state, `untyped/correct/incorrect/extra`, `Backspace`, `Tab+Enter` / `Esc` restart, `Caps Lock` detection).
- [x] Build smooth `Caret` (`translate3d` + `requestAnimationFrame`), Focus Mode fade-out, and 3-line auto-scrolling word viewport.
- [x] Support `time` (`15s/30s/60s/120s`), `words` (`10/25/50/100`), `quote`, and `zen` modes + `punctuation` & `numbers` toggles.
- [x] Build `ResultsScreen` with WPM, Raw WPM, Accuracy, Consistency, character breakdown, and interactive `recharts` WPM/Raw/Error chart.

## Phase 3: Themes, Audio & Command Palette
- [x] Implement CSS-variable theme engine with 8 presets (*Serika Dark*, *Dracula*, *Nord*, *Catppuccin Mocha*, *Botanical*, *Tokyo Night*, *Paper Light*, *Solarized Light*).
- [x] Add font family, font size, caret style, and live-WPM settings.
- [x] Add Web Audio API keystroke & error sound profiles (`mechanical`, `thock`, `soft`).
- [x] Build keyboard-driven Command Palette (`Esc` or `Cmd/Ctrl + Shift + P`).

## Phase 4: Full-Stack Integration (Accounts, Sync & Leaderboards)
- [x] Build `AuthModal` (login/register) and JWT session restoration in `App.tsx`.
- [x] Sync `user_settings` from PostgreSQL on login and persist changes via `PUT /api/settings`.
- [x] Auto-save completed tests via `POST /api/results` and surface "New Personal Best!" badges/toasts.
- [x] Build `ProfileView` (test history, stats summary, weak keys, PBs) and `LeaderboardView` (`15s` & `60s` global rankings).
