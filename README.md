# History of

A SvelteKit timeline app that renders historical point events and eras on a canvas.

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
- `/admin` — admin editor

In local mode (`PUBLIC_TIMELINE_SOURCE=local`), `/admin` saves directly to `src/lib/events/data/timeline.json` through a local Vite dev endpoint.

## Data source (Stage 3)

Timeline data lives in `src/lib/events/data/timeline.json` (repo source of truth). The app can also load from an online source.

Configure via `.env` (see `.env.example`):

- `PUBLIC_TIMELINE_SOURCE=local` (default)
  - Reads bundled JSON.
  - Admin saves to local file during `pnpm dev`.
- `PUBLIC_TIMELINE_SOURCE=remote`
  - Reads timeline JSON from `PUBLIC_TIMELINE_READ_URL` at runtime.
  - Useful for a hosted JSON/API endpoint.
- `PUBLIC_TIMELINE_SOURCE=github`
  - Reads from the GitHub raw file URL (or configured repo/path/branch).
  - Admin saves via GitHub Contents API using a fine-grained PAT entered in `/admin`.
  - The PAT is stored in browser `localStorage` on the admin device only (not committed).

### GitHub mode (free)

1. Keep `src/lib/events/data/timeline.json` in the repo.
2. Set:
   ```env
   PUBLIC_TIMELINE_SOURCE=github
   PUBLIC_TIMELINE_GITHUB_OWNER=<owner>
   PUBLIC_TIMELINE_GITHUB_REPO=<repo>
   PUBLIC_TIMELINE_GITHUB_BRANCH=main
   PUBLIC_TIMELINE_GITHUB_PATH=src/lib/events/data/timeline.json
   ```
3. Deploy the static site.
4. Open `/admin`, paste a fine-grained GitHub PAT (Contents: Read and write for the repo), save token, then save timeline.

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
- Historical dates support BCE/CE structured input in admin.
