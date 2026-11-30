# Coding Agent Rules (`AGENTS.md`)

## 1. Source of Truth & Inspection
- Always read `docs/prd.md`, `docs/design.md`, `docs/ARCHITECTURE.md`, `docs/DATABASE.md`, `docs/API.md`, and `docs/phases.md` before making architectural or schema changes.
- Inspect existing code and reuse existing helpers/components before creating new ones.

## 2. Frontend Rules (React + TypeScript)
- **Strict Type Safety**: `tsconfig.json` has `"strict": true` and `noUnusedLocals`/`noUnusedParameters` enabled. Never use `any` for API payloads or typing engine state.
- **Typing Loop Performance**:
  - Keep `Word.tsx` wrapped in `React.memo` so non-active words do not re-render on keystrokes.
  - Perform zero network I/O during an active typing test; submit results asynchronously after completion.
  - Use `tabular-nums` for live telemetry (`WPM`, `Accuracy`, `Timer`, `Streak`).
- **Theming**: Use CSS custom properties (`var(--bg-color)`, `var(--main-color)`, etc.) defined in `frontend/src/data/themes.ts` and `frontend/src/index.css`. Do not hardcode theme colors inside components.

## 3. Backend Rules (Spring Boot + PostgreSQL)
- **Migrations**: All schema changes must be added as new versioned Flyway scripts (`V3__...sql`) in `backend/src/main/resources/db/migration/`. Keep `ddl-auto: validate` intact and ensure SQL remains compatible with both PostgreSQL 16 and H2 (`MODE=PostgreSQL`).
- **DTOs & Validation**: Use Java `record` DTOs with `jakarta.validation` annotations for request bodies. Never expose `User.passwordHash` in responses.
- **Authorization**: Derive user identity exclusively from `Authentication.getPrincipal()` (JWT `UUID`), never from client-supplied user IDs.
- **Score Integrity**: Preserve server-side sanity checks in `TestResultService`.

## 4. Secrets & Environment
- Never commit `.env` files, real JWT secrets, or production database credentials. Use environment variable placeholders in `application.yml`.

## 5. Testing, Verification & Git Discipline
- Before completing any backend change: run `mvn test` in `backend/`.
- Before completing any frontend change: run `npm run build` (`tsc -b && vite build`) in `frontend/`.
- Keep commits focused with clear conventional commit messages (`feat:`, `fix:`, `style:`, `docs:`).
- Update `docs/phases.md` and `docs/memory.md` when completing major milestones.
