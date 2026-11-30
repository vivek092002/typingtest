# Database Specification (`DATABASE.md`)

## 1. Database Technology
- **Production / Local Dev**: **PostgreSQL 16** (defined in `docker-compose.yml`, port `5432`, database `typingdb`).
- **Automated Tests**: **H2** in `MODE=PostgreSQL;DATABASE_TO_LOWER=TRUE` (`backend/src/test/resources/application.yml`).
- **Schema Management**: **Flyway** (`ddl-auto: validate` in Hibernate — Hibernate never mutates schema).

---

## 2. Entity-Relationship Diagram
```text
users (1) ─────────── (1) user_settings      [PK/FK user_id -> users.id, ON DELETE CASCADE]
  │
  ├── (1) ─────────── (*) test_results       [FK user_id -> users.id, ON DELETE CASCADE]
  │                         │
  │                         └── (1) ── (0..1) personal_bests [FK best_result_id -> test_results.id, ON DELETE SET NULL]
  │
  ├── (1) ─────────── (*) personal_bests     [FK user_id -> users.id, ON DELETE CASCADE]
  │
  └── (1) ─────────── (*) key_analytics      [PK (user_id, key_char), FK user_id -> users.id, ON DELETE CASCADE]
```

---

## 3. Tables & Columns

### `users`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY` | Generated via `GenerationType.UUID` |
| `username` | `VARCHAR(32)` | `NOT NULL, UNIQUE` | Case-insensitive lookup in repo |
| `email` | `VARCHAR(255)` | `NOT NULL, UNIQUE` | Normalized lowercase on register |
| `password_hash` | `VARCHAR(255)` | `NOT NULL` | BCrypt hash; never returned in API |
| `created_at` | `TIMESTAMP WITH TIME ZONE` | `NOT NULL, DEFAULT NOW()` | Account creation timestamp |

### `user_settings`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `user_id` | `UUID` | `PRIMARY KEY, FK -> users(id) ON DELETE CASCADE` | Shared PK (`@MapsId`) |
| `theme` | `VARCHAR(50)` | `NOT NULL, DEFAULT 'obsidian_mint'` | Updated in `V2` migration |
| `custom_theme_json` | `TEXT` | `NULL` | JSON-serialized custom color map |
| `font_family` | `VARCHAR(50)` | `NOT NULL, DEFAULT 'JetBrains Mono'` | Active typing font |
| `font_size` | `INT` | `NOT NULL, DEFAULT 24` | Validated `12..48` in DTO |
| `caret_style` | `VARCHAR(20)` | `NOT NULL, DEFAULT 'line'` | `line`, `block`, `underline`, `off` |
| `smooth_caret` | `BOOLEAN` | `NOT NULL, DEFAULT TRUE` | Caret CSS transition toggle |
| `sound_profile` | `VARCHAR(30)` | `NOT NULL, DEFAULT 'off'` | `off`, `mechanical`, `thock`, `soft` |
| `show_live_wpm` | `BOOLEAN` | `NOT NULL, DEFAULT TRUE` | Live WPM visibility |
| `blind_mode` | `BOOLEAN` | `NOT NULL, DEFAULT FALSE` | Hide typing errors during test |
| `updated_at` | `TIMESTAMP WITH TIME ZONE` | `NOT NULL, DEFAULT NOW()` | Last preference update |

### `test_results`
| Column | Type | Constraints |
|---|---|---|
| `id` | `UUID` | `PRIMARY KEY` |
| `user_id` | `UUID` | `NOT NULL, FK -> users(id) ON DELETE CASCADE` |
| `mode` | `VARCHAR(20)` | `NOT NULL` (`time`, `words`, `quote`, `zen`) |
| `mode_config` | `VARCHAR(20)` | `NOT NULL` (`15`, `30`, `60`, `120`, `10`, `25`, `50`, `100`, `short`, `medium`, `long`) |
| `language` | `VARCHAR(30)` | `NOT NULL, DEFAULT 'english'` |
| `punctuation` | `BOOLEAN` | `NOT NULL, DEFAULT FALSE` |
| `numbers` | `BOOLEAN` | `NOT NULL, DEFAULT FALSE` |
| `wpm` | `NUMERIC(6,2)` | `NOT NULL` |
| `raw_wpm` | `NUMERIC(6,2)` | `NOT NULL` |
| `accuracy` | `NUMERIC(5,2)` | `NOT NULL` |
| `consistency` | `NUMERIC(5,2)` | `NOT NULL` |
| `char_correct` | `INT` | `NOT NULL` |
| `char_incorrect` | `INT` | `NOT NULL` |
| `char_extra` | `INT` | `NOT NULL` |
| `char_missed` | `INT` | `NOT NULL` |
| `duration_seconds` | `INT` | `NOT NULL` |
| `wpm_timeline` | `TEXT` | `NULL` (JSON array of `{ second, wpm, rawWpm, errors }`) |
| `created_at` | `TIMESTAMP WITH TIME ZONE` | `NOT NULL, DEFAULT NOW()` |

### `personal_bests`
| Column | Type | Constraints |
|---|---|---|
| `id` | `UUID` | `PRIMARY KEY` |
| `user_id` | `UUID` | `NOT NULL, FK -> users(id) ON DELETE CASCADE` |
| `mode` | `VARCHAR(20)` | `NOT NULL` |
| `mode_config` | `VARCHAR(20)` | `NOT NULL` |
| `language` | `VARCHAR(30)` | `NOT NULL, DEFAULT 'english'` |
| `punctuation` | `BOOLEAN` | `NOT NULL, DEFAULT FALSE` |
| `numbers` | `BOOLEAN` | `NOT NULL, DEFAULT FALSE` |
| `wpm` | `NUMERIC(6,2)` | `NOT NULL` |
| `accuracy` | `NUMERIC(5,2)` | `NOT NULL` |
| `best_result_id` | `UUID` | `NULL, FK -> test_results(id) ON DELETE SET NULL` |
| `achieved_at` | `TIMESTAMP WITH TIME ZONE` | `NOT NULL, DEFAULT NOW()` |

- **Unique Constraint**: `uq_personal_bests_scope` on `(user_id, mode, mode_config, language, punctuation, numbers)`.

### `key_analytics`
| Column | Type | Constraints |
|---|---|---|
| `user_id` | `UUID` | `PK, FK -> users(id) ON DELETE CASCADE` |
| `key_char` | `VARCHAR(1)` | `PK` |
| `total_hits` | `INT` | `NOT NULL, DEFAULT 0` |
| `total_misses` | `INT` | `NOT NULL, DEFAULT 0` |
| `avg_latency_ms` | `NUMERIC(6,2)` | `NOT NULL, DEFAULT 0` |

---

## 4. Indexes
- `idx_test_results_user_created` on `test_results(user_id, created_at DESC)` — powers paginated user history (`GET /api/results/history`).
- `idx_personal_bests_leaderboard` on `personal_bests(mode, mode_config, language, punctuation, numbers, wpm DESC)` — powers `GET /api/leaderboard` without scanning `test_results`.

---

## 5. Ownership, Sensitive Data & Migrations
- **Ownership**: All `/api/settings` and `/api/results/**` queries derive `userId` strictly from the authenticated JWT principal (`Authentication.getPrincipal()`), never from request body parameters.
- **Sensitive Data**: `users.password_hash` uses BCrypt; `email` is only returned to the authenticated owner via `/api/auth/register`, `/api/auth/login`, and `/api/auth/me` (never in `/api/leaderboard`).
- **Migrations**:
  - `V1__init_schema.sql` — Initial schema, FKs, unique constraint, and indexes.
  - `V2__default_theme_obsidian_mint.sql` — Sets default `user_settings.theme` to `'obsidian_mint'`.
- **Backup/Recovery**: Standard `pg_dump` / volume snapshots on `postgres_data` in `docker-compose.yml`.
