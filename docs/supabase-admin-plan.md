# Supabase + Admin Plan (saved for later)

Date saved: 2026-04-04
Status: idea/plan only (not started)

## Goal
Keep the timeline viewer and admin UI as a static SvelteKit app on GitHub Pages, but move data/auth to a managed backend for better security, faster DB access, and a proper admin workflow.

## Recommended architecture (free, secure)
- **Frontend (GitHub Pages, static, single app)**
  - `/` = public timeline viewer (read-only)
  - `/admin/*` = admin UI (requires login for writes)
- **Backend (Supabase, managed/free, no self-hosting)**
  - Postgres DB (source of truth)
  - Supabase Auth (email magic link or GitHub/Google OAuth)
  - Row Level Security (RLS)
  - Supabase REST API / client SDK

No monorepo needed for this.

## Why this option
- Security paramount: real auth + DB-level RLS; no GitHub PAT in browser/localStorage.
- Free: Supabase free tier + GitHub Pages.
- Faster/better than JSON file: indexed DB reads, proper CRUD, scalable later.
- Low ops: Supabase hosts Auth/DB/API; we host only static frontend.

## Data model (initial)
### `point_events`
- `id` (text/uuid, pk)
- `title` (text, required)
- `date_iso` (text, required)
- `description` (text, nullable)
- `url` (text, nullable)
- `tags` (text[] default empty)
- `important` (bool default false)
- `bookmarked` (bool default false)
- `connections` (jsonb default [])
- `created_at` (timestamptz)
- `updated_at` (timestamptz)

### `eras`
- `id` (text/uuid, pk)
- `title` (text, required)
- `start_iso` (text, required)
- `end_iso` (text, required)
- `description` (text, nullable)
- `color` (text, nullable)
- `url` (text, nullable)
- `tags` (text[] default empty)
- `important` (bool default false)
- `bookmarked` (bool default false)
- `created_at` (timestamptz)
- `updated_at` (timestamptz)

### `admins` (allowlist)
- `user_id` (uuid pk, references auth.users)
- `email` (text, optional)
- `created_at` (timestamptz)

Initial data source for migration: `src/lib/events/data/timeline.json`.

## Security rules (critical)
- Enable RLS on all tables.
- Public read policy: anon can `select` events/eras only.
- Admin write policy: authenticated user can `insert/update/delete` only if present in `admins` allowlist.
- Frontend uses only `PUBLIC_SUPABASE_URL` + `PUBLIC_SUPABASE_ANON_KEY`.
- Never expose `service_role` key in frontend.

## Frontend changes (when implementing)
1. Add Supabase client and env vars (`PUBLIC_SUPABASE_URL`, `PUBLIC_SUPABASE_ANON_KEY`).
2. Replace timeline read with Supabase read (keep current timeline JSON shape via mapper/view/RPC if helpful).
3. Add admin login/logout/session handling.
4. Replace local/GitHub save flow with Supabase CRUD through existing admin UI.
5. Keep static adapter/GitHub Pages deploy.

## Phased rollout
1. **Setup**: create Supabase project, tables, RLS, admin allowlist; import `timeline.json`.
2. **Read path**: timeline viewer reads from Supabase.
3. **Admin path**: admin uses Supabase Auth + CRUD.
4. **Cleanup**: remove localStorage GitHub-token flow and production-local assumptions.

## Notes / alternatives considered
- Cloudflare D1 + Workers + Cloudflare Access: also free/secure, more DIY; good later if edge SQL/control needed.
- Public admin with localStorage PAT: not recommended (security risk).
- Monorepo: not needed now; revisit only if apps are split into separately deployed packages/apps.
