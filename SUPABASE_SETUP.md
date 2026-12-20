# Keyflow Supabase Setup (Pure Supabase Backend)

`keyflow` uses **Supabase** for Authentication (Email/Password + Google OAuth), PostgreSQL Database, Row-Level Security (RLS), and server-side score validation (`submit_test_result` RPC) — no separate backend server required.

---

## 1. Create a Supabase Project
1. Go to [supabase.com](https://supabase.com/) and create a new project.
2. Open **SQL Editor** in your Supabase Dashboard, paste the contents of [supabase/schema.sql](file:///Users/vivekkumar/typingwebsite/supabase/schema.sql), and click **Run**.
   - This creates `users`, `user_settings`, `test_results`, `personal_bests`, and `key_analytics`.
   - It also sets up the `on_auth_user_created` trigger (auto-creating user profiles & default settings on signup/OAuth), RLS policies, and the `submit_test_result` RPC.

---

## 2. Enable Google OAuth (Optional)
1. In your Supabase Dashboard, go to **Authentication → Providers → Google** and toggle it **On**.
2. Add your Google Cloud OAuth **Client ID** and **Client Secret**.
3. Under **Authentication → URL Configuration**:
   - **Site URL**: `http://localhost:5173`
   - **Redirect URLs**: `http://localhost:5173/**`

---

## 3. Configure Frontend Environment Variables
Create `frontend/.env.local` (copied from [frontend/.env.example](file:///Users/vivekkumar/typingwebsite/frontend/.env.example)):

```env
VITE_SUPABASE_URL=https://<your-project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<your-supabase-anon-key>
```

Find both values in **Supabase Dashboard → Project Settings → API**.

---

## 4. Run Locally
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173/`.
