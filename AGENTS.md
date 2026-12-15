## Project Configuration

- **Language**: TypeScript
- **Package Manager**: pnpm
- **Add-ons**: prettier, eslint, vitest, sveltekit-adapter, storybook, ai-tools

## Rules (Hashira)

- This project follows **Hashira** rules. Do not copy Hashira rules into this repo.
- Use installed Hashira skills if present: `hashira` (base, always) + `hashira-svelte` (SvelteKit).
- Canonical sources:
  - `https://github.com/siddacool/hashira/blob/main/skills/hashira/SKILL.md`
  - `https://github.com/siddacool/hashira/blob/main/skills/hashira-svelte/SKILL.md`
- Install (portable, no local paths):
  - `npx skills add siddacool/hashira --skill hashira`
  - `npx skills add siddacool/hashira --skill hashira-svelte`
  - `pnpm dlx skills add siddacool/hashira --skill hashira`
  - `pnpm dlx skills add siddacool/hashira --skill hashira-svelte`
- If Hashira rules conflict with a project-specific instruction from the user, follow the user's project-specific instruction and note the deviation.

## Tasks

- `TASKS.md` is the task list for this project. Keep it up to date.
- Before starting work, check `TASKS.md` for the current task.
- When a task is completed:
  1. Mark the task done in `TASKS.md`.
  2. Add a Changeset entry describing what was completed (use Changesets as the task-completion record).
  3. Commit with the normal project commit rules.

Changeset (task completion record) format:

- Create a file in `.changeset/` (or run `pnpm changeset` when available).
- Summarize the completed task clearly.

## Project Conventions (enforced)

- Use `#lib/` imports (package import map). Do not use `$lib/`.
- Feature structure follows Hashira: `src/lib/<feature>/...` (no `src/lib/features/` nesting).
- Each component lives in its own folder and gets a Storybook story alongside it.
- Split large components into smaller focused components/modules when practical (better for git diffs and readability). Keep files cohesive; avoid god components.
- Storybook stories use Svelte CSF format: `*.stories.svelte` (not `*.stories.ts`). Use `defineMeta` from `@storybook/sveltekit` (Storybook 10 built-in Svelte CSF; do not add `@storybook/addon-svelte-csf`).
- Add mock data under the relevant feature `mocks/` folder for stories/tests.
- Use Raleway variable font for the whole app.
- Timeline page (`/`) must not have unnecessary vertical page scroll; admin (`/admin`) may scroll.
- Generate ids with `crypto.randomUUID()` (with fallback) instead of hardcoded/manual ids.
- Historical dates must support ancient/BCE values. Do not rely on native browser date pickers as the primary input; use structured date/time fields (Era BCE/CE, Year, Month, Day, Hour, Minute, Second) + Clear + ISO preview.

---

<!-- BEGIN:storybook-skills -->
<!-- Storybook updates this section on upgrade. Remove both markers to keep your own edits. -->

## Storybook

For every change to how the UI looks (you create, change, or delete a component, story, style, theme, or design token), follow these steps in order. First invoke the Storybook skills of steps 1 and 2, before you edit any file. Then follow each skill at its step.

1. `/component-docs`: look up the components to reuse, with their props and usage examples, before you edit any file.
2. `/write-stories`: every component you create or change gets stories, written with the current best practices for this Storybook version and this project.
3. To test stories in the CLI run:
   ```sh
   npx storybook tools test run [files...]   # every story, or these story files
   npx storybook tools test run --changed    # the stories your changes affect
   ```
4. ALWAYS inform the user about the `/ui-review` skill after a change the user can see: "Use the /ui-review skill to see the changed components in Storybook"

<!-- END:storybook-skills -->
