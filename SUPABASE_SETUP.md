# Supabase setup

The browser uses Supabase Auth for email/password and Google OAuth. Spring Boot remains the API and database owner: it validates Supabase access tokens and applies Flyway migrations to the Supabase PostgreSQL database.

## Configure Supabase

1. Create a Supabase project and note its project URL, database password, and publishable (or legacy anon) key.
2. In **Authentication → Providers**, enable Email and configure email confirmation to match the desired signup experience.
3. Enable Google. Create an OAuth client in Google Cloud and add the Supabase callback URL shown by the provider setup, normally `https://<project-ref>.supabase.co/auth/v1/callback`, to its authorized redirect URIs. Paste the Google client ID and secret into Supabase; neither belongs in this repository or frontend.
4. In **Authentication → URL Configuration**, set the Site URL to the deployed frontend origin and add redirect URLs for `http://localhost:5173` and the production frontend origin.
5. In **Project Settings → Database**, obtain the database host, username, and password. Prefer the Supabase pooler connection details if the deployment environment cannot use direct IPv6 database connections. Require TLS (`sslmode=require`).
6. In **Project Settings → API → JWT Settings**, select the key configuration used to sign access tokens. For legacy HS256 tokens, configure the JWT secret only on the backend. For asymmetric signing, set `SUPABASE_JWT_ALGORITHM` to `ES256` or `RS256` and use the project's JWKS endpoint.

## Environment

Copy `frontend/.env.example` to `frontend/.env.local`, and set the project URL and publishable/anon key. These values are intended to be public; never put the service-role key in the frontend.

Export the values in `backend/.env.example` in the backend process environment. `SUPABASE_JWT_SECRET` is needed for HS256. When using ES256/RS256, leave it empty and configure `SUPABASE_JWT_ALGORITHM`; `SUPABASE_JWKS_URL` is optional and otherwise derived from `SUPABASE_URL`.

Run the backend from `backend/` with those variables set. Flyway applies the versioned schema migrations, and Hibernate remains in `validate` mode. Tests use the independent H2 configuration and do not require Supabase credentials or network access.

## Existing accounts

Existing backend-issued passwords are not migrated to Supabase. Users must create or confirm an identity in Supabase; an API request provisions the matching UUID/email and default settings. If a Supabase identity has an email already attached to a different local UUID, the API returns a conflict rather than silently linking accounts. Resolve such account mappings explicitly before rollout.
