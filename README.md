# History of

A SvelteKit timeline app that renders historical point events and eras on a canvas.

Live site: https://siddacool.github.io/history-of/

## Stack

- SvelteKit + TypeScript
- `pnpm`
- Vitest + Storybook
- Static adapter (`@sveltejs/adapter-static`)

## Setup

```sh
pnpm install
cp .env.example .env
```

## Develop

```sh
pnpm dev
```

- `/` — public timeline
- `/admin/events` — admin editor (local dev only; redirects from `/admin`)
- `/admin/eras` — eras admin

## Data source

The main app reads timeline data at runtime (GitHub/remote mode) or from bundled JSON (local mode).

- **Bundled fallback:** `src/lib/events/data/timeline.json` (in this app repo)
- **Data repo (recommended):** `siddacool/history-of-data` with `timeline.json` at root

Configure via `.env` (see `.env.example`):

- `PUBLIC_TIMELINE_SOURCE=local`
  - Reads bundled JSON.
  - Admin saves to local file during `pnpm dev`.
- `PUBLIC_TIMELINE_SOURCE=remote`
  - Reads timeline JSON from `PUBLIC_TIMELINE_READ_URL` at runtime.
- `PUBLIC_TIMELINE_SOURCE=github`
  - Reads from the configured GitHub repo/path/branch.
  - Local admin can save via GitHub Contents API using a fine-grained PAT.
  - The PAT is stored in browser `localStorage` on the admin device only (not committed).

### GitHub data repo mode (recommended)

1. Use a public data repo (e.g. `https://github.com/siddacool/history-of-data`) with `timeline.json` at root.
2. Set env (local `.env` and workflow build env):
   ```env
   PUBLIC_TIMELINE_SOURCE=github
   PUBLIC_TIMELINE_GITHUB_OWNER=siddacool
   PUBLIC_TIMELINE_GITHUB_REPO=history-of-data
   PUBLIC_TIMELINE_GITHUB_BRANCH=main
   PUBLIC_TIMELINE_GITHUB_PATH=timeline.json
   ```
3. Create a GitHub fine-grained Personal Access Token (PAT) for the data repo:
   - GitHub → **Settings** → **Developer settings** → **Personal access tokens** → **Fine-grained tokens** → **Generate new token**.
   - **Resource owner**: your account.
   - **Repository access**: **Only select repositories** → select the data repo (e.g. `siddacool/history-of-data`).
   - **Repository permissions**: set **Contents** to **Read and write** (`Metadata` read-only is added automatically).
   - Generate and copy the token.
4. In local admin (`pnpm dev` → `/admin/events`), paste the PAT, save/check the token, then save timeline.

The PAT is stored in browser `localStorage` on the admin device only. Do not commit it.

Data commits go to the data repo (no main app redeploy required).

## Scripts

```sh
pnpm dev
pnpm build
pnpm preview
pnpm check
pnpm lint
pnpm test
pnpm storybook
```

## Notes

- Project rules follow Hashira (`hashira` + `hashira-svelte`).
- Use `#lib/` imports (not `$lib/`).
- Historical dates support BCE/CE.
