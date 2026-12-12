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
