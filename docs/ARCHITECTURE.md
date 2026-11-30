# Architecture Document (`ARCHITECTURE.md`)

## 1. System Overview & Tech Stack
`keyflow` is a full-stack typing test web application built as a clean two-tier monorepo (`frontend/` + `backend/`) backed by PostgreSQL:

- **Frontend (`frontend/`)**: **React 19 + TypeScript + Vite 6 + Tailwind CSS v4**
  - *Why*: Zero-overhead client-side keystroke loop (`<16ms` render latency), strict TypeScript types matching backend DTOs, and instant CSS custom-property theme switching.
  - Key libraries: `lucide-react`, `recharts`, `framer-motion`, `cmdk`, `sonner`, `@tanstack/react-query`, `axios`, `@fontsource/*`.
- **Backend (`backend/`)**: **Spring Boot 3.4.3 (Java 21 target)**
  - *Why*: Production-grade REST API with Spring Security, stateless JWT (`jjwt 0.12.6`), BCrypt password hashing, Spring Data JPA, Bean Validation, and Flyway migrations.
- **Database**: **PostgreSQL 16** (via `docker-compose.yml` or local Homebrew PostgreSQL)
  - *Test DB*: **H2** in `MODE=PostgreSQL` (`src/test/resources/application.yml`) so integration tests verify Flyway migrations and Hibernate schema validation without external containers.

---

## 2. Folder Structure
```text
typingwebsite/
├── docker-compose.yml              # PostgreSQL 16 service
├── docs/                           # Source-of-truth project documentation
├── frontend/
│   ├── vite.config.ts              # Proxies /api -> http://localhost:8080
│   └── src/
│       ├── api/client.ts           # Axios client + JWT Bearer interceptor
│       ├── components/
│       │   ├── auth/               # AuthModal, ProfileView
│       │   ├── results/            # ResultsScreen (recharts WPM/Raw chart)
│       │   ├── typing/             # TypingArea, Word (React.memo), Keyboard3D
│       │   └── ui/                 # CommandPalette, LeaderboardView
│       ├── data/                   # themes.ts (Marvel/DC/Studio), words, quotes
│       ├── hooks/                  # useTypingEngine, useSound (Web Audio API)
│       ├── lib/                    # metrics.ts, wordGenerator.ts
│       └── types/index.ts          # Strict TS interfaces
└── backend/
    ├── pom.xml
    └── src/
        ├── main/java/com/typing/
        │   ├── config/             # SecurityConfig, JwtAuthFilter, GlobalExceptionHandler
        │   ├── controller/         # Auth, Settings, Result, Leaderboard controllers
        │   ├── dto/                # Java record DTOs with Bean Validation
        │   ├── entity/             # JPA entities
        │   ├── repository/         # Spring Data JPA repositories
        │   └── service/            # AuthService, JwtService, UserSettingsService, TestResultService, LeaderboardService
        └── main/resources/
            ├── application.yml
            └── db/migration/       # Flyway V1__init_schema.sql, V2__default_theme_obsidian_mint.sql
```

---

## 3. Data Flow & Typing Pipeline
1. **Active Typing (Zero Network I/O)**:
   - Keystrokes are captured by a hidden `<input>` in `TypingArea.tsx` (or virtual clicks on `Keyboard3D.tsx`) and processed by `useTypingEngine.ts`.
   - Non-active `Word` components are wrapped in `React.memo` so only the active word re-renders per keystroke.
   - Smooth caret coordinates are read inside `requestAnimationFrame` and applied via `transform: translate3d(x, y, 0)`.
   - Audio feedback is synthesized in real time via Web Audio API (`useSound.ts`).
2. **Test Completion**:
   - Guest users see `ResultsScreen` immediately; preferences stay in `localStorage`.
   - Authenticated users asynchronously `POST /api/results` with `wpmTimeline` and `keyStats`; the backend validates bounds, updates `personal_bests` and `key_analytics`, and returns `isNewPersonalBest`.

---

## 4. Authentication & Security Boundaries
- **Stateless JWT**: `POST /api/auth/register` and `POST /api/auth/login` issue a signed HMAC-SHA JWT (`app.jwt.secret`, 7-day default expiry).
- **Password Storage**: Hashed with `BCryptPasswordEncoder`; `passwordHash` is never serialized in any DTO.
- **Filter Chain (`SecurityConfig`)**:
  - Public: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/leaderboard/**`, `OPTIONS /**`.
  - Protected: All other endpoints require a valid `Bearer <token>` validated by `JwtAuthFilter` (which also verifies the user exists in `users`).
- **CORS**: Explicitly restricted via `app.cors.allowed-origins` (`http://localhost:5173` in dev).
- **Server-Side Trust**: `TestResultService.validateResultSanity()` rejects non-positive durations, `wpm < 0` or `> 350`, `accuracy` outside `0..100`, and negative character counts.

---

## 5. Environment Configuration & Error Handling
- **Backend Env Vars (`application.yml`)**:
  - `DB_URL` (default `jdbc:postgresql://localhost:5432/typingdb`)
  - `DB_USER` (default `typinguser`)
  - `DB_PASSWORD` (default `typingpass`)
  - `JWT_SECRET` (must be overridden with a 256-bit secret in production)
  - `JWT_EXPIRATION_MS` (default `604800000`)
  - `CORS_ORIGINS` (default `http://localhost:5173`)
- **Error Handling**: `GlobalExceptionHandler` normalizes `ResponseStatusException` and `MethodArgumentNotValidException` into `{ "error": "...", "message": "..." }` JSON responses.

---

## 6. Testing & Deployment Approach
- **Backend**: `mvn test` runs `TypingApiIntegrationTest` (`@SpringBootTest` + `MockMvc` + H2 PostgreSQL mode + Flyway).
- **Frontend**: `npm run build` runs `tsc -b && vite build` for strict type checking and production bundling.
- **MVP vs Future Scale**: Current monolith + single PostgreSQL instance handles all MVP auth, history, and leaderboards; future scale (Redis leaderboard caching, WebSocket multiplayer races) can be added without changing the core schema.
