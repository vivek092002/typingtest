# Product Requirements Document (PRD): Typing Website

## 1. Vision
Build a fast, minimalist, keyboard-first typing test web application inspired by Monkeytype, backed by a Spring Boot + PostgreSQL backend for user accounts, cloud-synced preferences, personal bests, and global leaderboards.

---

## 2. Target Users
- **Casual typists & students** looking to measure and improve typing speed (WPM) and accuracy.
- **Competitive typists & developers** who want zero-latency input, customizable themes/fonts, code-keyword practice, and verifiable leaderboard rankings.

---

## 3. Core Functional Requirements

### 3.1 Typing Engine & Test Modes (Guest & Authenticated)
- **Modes**:
  - `time`: `15s`, `30s`, `60s`, `120s`
  - `words`: `10`, `25`, `50`, `100`
  - `quote`: `short`, `medium`, `long`
  - `zen`: freeform typing (`Esc` or `Shift + Enter` to finish)
- **Modifiers**: Toggleable `punctuation` and `numbers`.
- **Word Lists**: English 200, English 1k, English 5k, Programming keywords (TS/Python/Rust), and curated quotes.
- **Typing UX**:
  - Zero-lag character-by-character feedback (`untyped`, `correct`, `incorrect`, `extra`).
  - Smooth gliding caret (`line`, `block`, `underline`, `off`) with idle blink.
  - 3-line auto-scrolling word viewport.
  - `Tab + Enter` or `Esc` for instant restart; "Repeat Test" for replaying the same word set.
  - `Caps Lock` active warning.

### 3.2 Metrics & Results Screen
- **Live Indicators**: Optional live WPM and remaining time/words counter.
- **Post-Test Metrics**:
  - **WPM**: `(correctChars / 5) / (elapsedSeconds / 60)`
  - **Raw WPM**: `(totalTypedChars / 5) / (elapsedSeconds / 60)`
  - **Accuracy**: `(correctKeystrokes / totalKeystrokes) * 100`
  - **Consistency**: Derived from coefficient of variation of per-second WPM samples.
- **Results View**: Interactive per-second WPM / Raw WPM / Error timeline chart, character breakdown (`correct / incorrect / extra / missed`), and quick actions (`Next Test`, `Repeat Test`, `Practice Missed Words`).

### 3.3 Customization & Accessibility
- **Theme Engine**: Instant CSS-variable switching with curated presets (*Serika Dark*, *Dracula*, *Nord*, *Catppuccin Mocha*, *Botanical*, *Paper Light*).
- **Typography**: Font family (`JetBrains Mono`, `Roboto Mono`, `Fira Code`, `Inter`) and font size controls.
- **Audio**: Web Audio API keystroke sound profiles (`off`, `mechanical`, `thock`, `soft`) + optional error sound.
- **Command Palette**: `Esc` or `Cmd/Ctrl + Shift + P` to change themes, modes, fonts, and settings via keyboard.

### 3.4 Accounts, Cloud Sync & Leaderboards
- **Authentication**: Register, Login, and persistent session via JWT.
- **Settings Sync**: Authenticated users' theme, font, caret, and sound settings persist in PostgreSQL.
- **Profile & History**: Paginated test history, aggregated stats (tests completed, average WPM), and Personal Bests (PBs) per mode/duration.
- **Leaderboards**: Public global rankings (e.g., `15s` and `60s` English) based on verified `personal_bests`.

---

## 4. Non-Functional Requirements
- **Performance**: `<16ms` keystroke-to-render latency (60fps+); avoid re-rendering completed/upcoming words on keystrokes.
- **Security**: BCrypt password hashing, stateless JWT auth, input validation, and server-side sanity checks on submitted test results.
- **Focus**: Dim secondary navigation/footer chrome while actively typing.
