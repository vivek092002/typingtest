# Project Memory & Decision Log

## Current Status
- **Workspace**: `/Users/vivekkumar/typingwebsite`
- **Stage**: Phases 1–4 implemented and verified.
  - **Backend**: `mvn -o test` passed (`TypingApiIntegrationTest`: 1 test, 0 failures, 0 errors) using H2 in PostgreSQL mode + Flyway `V1__init_schema.sql`.
  - **Frontend**: `npm run build` (`tsc -b && vite build`) passed cleanly.

---

## Key Architectural Decisions
- **2026-11-29 — Stack Selection**:
  - **Frontend**: React + TypeScript + Vite + Tailwind CSS v4 (`@tailwindcss/vite`).
  - **Backend**: Spring Boot 3.4.3 (Java 21 target, compiled with Homebrew OpenJDK 25) with Spring Security + JWT (`jjwt 0.12.6`) + Spring Data JPA + Flyway.
  - **Database**: PostgreSQL 16 (via `docker-compose.yml`) to persist user accounts, settings, test results, personal bests, and key analytics.
- **2026-11-30 — Cross-DB Flyway Compatibility**:
  - `V1__init_schema.sql` uses `TIMESTAMP WITH TIME ZONE` and `VARCHAR(1)` so the exact same migration runs on both PostgreSQL 16 and H2 (`MODE=PostgreSQL`) integration tests.
- **2026-11-30 — Java 25 Mockito Compatibility**:
  - Added `backend/src/test/resources/mockito-extensions/org.mockito.plugins.MockMaker` (`mock-maker-subclass`) so Spring Boot's test runner works on Java 25 without ByteBuddy self-attach.

---

## How to Run Locally
1. Start PostgreSQL: `docker compose up -d` (or point `DB_URL` / `DB_USER` / `DB_PASSWORD` to any PostgreSQL 16 instance).
2. Start Backend: `cd backend && mvn spring-boot:run` (runs on `http://localhost:8080`).
3. Start Frontend: `cd frontend && npm run dev` (runs on `http://localhost:5173`, proxying `/api` to `localhost:8080`).
