# Project & Engineering Rules

## 1. General & Documentation
- Keep `docs/` (`prd.md`, `design.md`, `phases.md`, `rules.md`, `memory.md`) up to date whenever architecture, schema, or phase progress changes.
- Update `docs/phases.md` checkboxes as tasks are completed and log key decisions in `docs/memory.md`.

## 2. Frontend (React + TypeScript)
- Strict TypeScript (`"strict": true`); no `any` types for API payloads or typing engine state.
- **Typing Performance**: Never re-render the entire word list on each keystroke; memoize non-active `Word` components.
- **Zero Layout Shift**: Use `tabular-nums` for live timers and WPM counters; reserve fixed space for mode bars and `Caps Lock` warnings.
- **Theming**: All colors must use CSS custom properties (`var(--bg)`, `var(--main)`, etc.)—never hardcode hex colors in components.

## 3. Backend (Spring Boot + PostgreSQL)
- **Database Migrations**: All schema changes must go through versioned Flyway migrations (`V1__...`, `V2__...`). Never rely on `ddl-auto: update` in production.
- **Security**:
  - Passwords must be hashed with BCrypt.
  - Never return `passwordHash` in any API response or DTO.
  - Use Java `record` DTOs with `@Valid` annotations for all request payloads.
  - Configure explicit CORS origins (`http://localhost:5173` in dev).
- **Score Integrity**: Validate submitted `test_results` server-side (reject impossible WPM, negative durations, or mismatched character counts).

## 4. Testing & Verification
- Backend: Write JUnit/MockMvc integration tests for auth, settings, result submission, and PB updates.
- Frontend: Verify `npm run build` and `tsc --noEmit` pass cleanly before considering any phase complete.
