# API Specification (`API.md`)

Base URL: `/api` (proxied from `http://localhost:5173/api` to `http://localhost:8080/api` in development).

---

## 1. Conventions
- **Authentication**: Stateless `Authorization: Bearer <jwt>` header for protected endpoints.
- **Validation & Error Format**: Handled by `GlobalExceptionHandler`:
  ```json
  {
    "error": "VALIDATION_ERROR",
    "message": "username: size must be between 3 and 32"
  }
  ```

---

## 2. Auth Endpoints (`/api/auth`)

### `POST /api/auth/register` *(Public)*
- **Request (`RegisterRequest`)**:
  - `username` (`string`, 3–32 chars, `^[a-zA-Z0-9_]+$`)
  - `email` (`string`, valid email, max 255)
  - `password` (`string`, 8–100 chars)
- **Response (`201 Created` — `AuthResponse`)**: `{ token, user, settings }`
- **Errors**: `409 Conflict` if username or email already exists; `400 Bad Request` on validation failure.

### `POST /api/auth/login` *(Public)*
- **Request (`LoginRequest`)**: `{ emailOrUsername, password }`
- **Response (`200 OK` — `AuthResponse`)**: `{ token, user, settings }`
- **Errors**: `401 Unauthorized` on invalid credentials.

### `GET /api/auth/me` *(Authenticated)*
- **Response (`200 OK` — `UserProfileDto`)**: `{ id, username, email, createdAt }`

---

## 3. Settings Endpoints (`/api/settings`) *(Authenticated)*

### `GET /api/settings`
- **Response (`200 OK` — `UserSettingsDto`)**:
  ```json
  {
    "theme": "obsidian_mint",
    "customThemeJson": null,
    "fontFamily": "JetBrains Mono",
    "fontSize": 24,
    "caretStyle": "line",
    "smoothCaret": true,
    "soundProfile": "off",
    "showLiveWpm": true,
    "blindMode": false
  }
  ```

### `PUT /api/settings`
- **Request (`UserSettingsDto`)**: Validated (`fontSize` between `12` and `48`, non-blank `theme`, `fontFamily`, `caretStyle`, `soundProfile`).
- **Response (`200 OK` — `UserSettingsDto`)**: Updated settings.

---

## 4. Test Results & Stats Endpoints (`/api/results`) *(Authenticated)*

### `POST /api/results`
- **Request (`SubmitResultRequest`)**:
  `{ mode, modeConfig, language, punctuation, numbers, wpm, rawWpm, accuracy, consistency, charCorrect, charIncorrect, charExtra, charMissed, durationSeconds, wpmTimeline[], keyStats[] }`
- **Server-Side Sanity Checks**:
  - `durationSeconds > 0`
  - `0 <= wpm <= 350`
  - `0 <= accuracy <= 100`
  - All character counts `>= 0`
- **Response (`201 Created` — `SubmitResultResponse`)**:
  `{ result, isNewPersonalBest, previousBestWpm }`

### `GET /api/results/history?page=0&size=20`
- **Pagination**: `page` (0-indexed), `size` (capped at `50` server-side).
- **Response (`200 OK`)**: Spring `Page<TestResultDto>` ordered by `createdAt DESC`.

### `GET /api/results/stats`
- **Response (`200 OK` — `UserStatsDto`)**:
  `{ totalTests, totalTimeSeconds, averageWpm, averageAccuracy, personalBests[], weakKeys[] }` (`weakKeys` returns top 10 by `totalMisses DESC`).

---

## 5. Leaderboard Endpoint (`/api/leaderboard`) *(Public)*

### `GET /api/leaderboard`
- **Query Params**:
  - `mode` (default `time`)
  - `modeConfig` (default `15`)
  - `language` (default `english`)
  - `punctuation` (default `false`)
  - `numbers` (default `false`)
- **Response (`200 OK` — `LeaderboardResponse`)**:
  `{ mode, modeConfig, language, entries: [{ rank, username, wpm, accuracy, achievedAt }] }` (top 50).

---

## 6. Required Environment Variables
- `DB_URL`, `DB_USER`, `DB_PASSWORD`
- `JWT_SECRET`, `JWT_EXPIRATION_MS`
- `CORS_ORIGINS`
