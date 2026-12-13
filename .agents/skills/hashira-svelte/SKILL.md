---
name: hashira-svelte
description: Apply Hashira Svelte/SvelteKit project rules. Use when creating or modifying SvelteKit apps, components, routes, stores, and feature structure. Apply together with the base `hashira` skill.
---

# Hashira Svelte Rules

Svelte/SvelteKit-specific rules for AI agents. **Also apply the base `hashira` skill** in every project.

## Scope

- Target: **SvelteKit + TypeScript** projects.
- Adapt only when the user explicitly requests a different stack.

## Defaults (MUST)

- Stack: SvelteKit + TypeScript.
- Package manager: `pnpm`. <!-- customize -->
- Language: TypeScript only. Do not create plain JS source files unless explicitly requested.
- Styling: SCSS only (`.scss`). Do not use plain CSS unless explicitly requested.
- Testing: Vitest for SvelteKit/Vite projects.
- Use current LTS-compatible tooling.

## Project Setup (MUST)

- Scaffold with official Svelte CLI (`sv create`) unless user requests otherwise.
- Include only essentials: TypeScript, SCSS support, Vitest, lint/format config, `README.md`, `.gitignore`.
- Store secrets/config in env vars. Never hardcode secrets.
- Add scripts: `dev`, `build`, `preview`, `check`, `lint`, `format`, `test` (as applicable).

## Architecture (MUST)

- Organize by feature, not by file type.
- No loose code directly in `src/lib/`. Only feature folders and reserved folders (`common/`, `server/`) live at `src/lib/`.
- `common/` and `server/` are reserved top-level names — do not create a feature named `common` or `server`.
- Do not create a `shared/` folder. Use `common/` for cross-feature/app-level code.
- Do not create empty folders.

### Project Structure

```text
src/
  lib/
    <feature-a>/
    <feature-b>/
    common/            # reserved: cross-feature/app-level code only
    server/            # reserved: app-level server-only code only (SvelteKit $lib/server guard)
  routes/
static/
```

### Feature Structure (create only needed folders)

```text
<feature>/
  api/
  db/
  logic/
  store/
  validation/
  types/
  constants/
  config/
  utils/
  resources/
  mocks/
  components/
  server/
  styles/
  index.ts
```

## Folder Responsibilities (MUST FOLLOW)

- `api/`: external API calls only. NEVER update stores, access DB, validate, or contain UI logic.
- `db/`: persistence only (IndexedDB/Dexie/local DB). NEVER fetch external APIs, show toasts, navigate, or validate.
- `logic/`: business workflows/side-effect orchestration. NEVER render UI or query DOM/components.
- `store/`: reactive state only. NEVER fetch APIs, access DB directly, or validate.
- `validation/`: pure validation only. NEVER save data, mutate state, or trigger side effects.
- `types/`: interfaces/types only. No runtime code.
- `constants/`: simple immutable fixed values only. No labels/icons/options/behavior config.
- `config/`: options/labels/icons/forms/tables/charts/behavior config only. NEVER business logic, persistence, or API calls.
- `utils/`: pure helper functions only. No store/DB/API/UI side effects.
- `resources/`: feature-specific assets that should not go in global `static/`.
- `mocks/`: dev/test/storybook data only.
- `components/`: UI only. Small, focused, split by responsibility.
- `server/`: server-only code only (`*.server.ts` when appropriate). NEVER import into client components/stores.
- `styles/`: shared SCSS/CSS for the feature (tokens/mixins/partials). Component-specific SCSS stays next to the component.

Placement rules:

- App-level DB setup -> `common/db/`.
- App-level server-only code -> `src/lib/server/` (reserved; SvelteKit blocks client imports from `$lib/server`).
- Shared/cross-feature pure helpers -> `common/utils/`.
- Shared styles/tokens/resets/layer order -> `common/styles/` (e.g. `layers.scss`, `reset.scss`, `tokens.scss`).
- If code belongs to one feature, keep it in that feature.
- If multiple features need it and no single feature owns it, move to `common/`.

## `common/` Guardrails (MUST)

- `common/` is reserved for cross-feature/app-level code only.
- `common/` MUST NOT import from named feature folders.
- Features MAY import from `common/`.
- Do not put feature-specific business logic in `common/`.
- Do not move code to `common/` for convenience.

Allowed `common/` subfolders (only when needed): `components/`, `utils/`, `constants/`, `config/`, `types/`, `db/`, `styles/`.

## `server/` Guardrails (MUST)

- `src/lib/server/` is reserved for app-level server-only code.
- Do not create a feature named `server`.
- Keep server-only code in `src/lib/server/` or inside a feature's `server/` folder (`*.server.ts` when appropriate).
- Never import server-only code into client components/stores.

## Boundaries & Data Flow (MUST)

- Routes (`src/routes/**`) stay thin: routing/layout/load-action wiring and composition only. No domain/business logic in routes.
- Do not deep-import another feature's internals.
- Cross-feature imports use the target feature public API (`$lib/<feature>` via `index.ts`) when exposed.
- If two+ features need the same code, move it to `common/`.

Data flow:

```text
User action -> Component -> logic.<action>() -> validation (if needed) -> db/api -> store update/refresh -> UI update
```

## Naming & File Structure (MUST)

- Feature folders: `kebab-case`.
- Component files: `PascalCase.svelte`.
- TS files: `kebab-case.ts`. <!-- customize -->
- Types/interfaces: `PascalCase` (no `I` prefix).
- Tests: `*.test.ts`.
- Stories: `*.stories.ts`.
- Server-only: `*.server.ts` when appropriate.

Folder-per-unit pattern (preferred when tests/multiple files exist):

```text
utils/
  format-currency/
    format-currency.ts
    format-currency.test.ts
```

Apply same pattern to `logic/`, `validation/`, and similar units when useful. Folder name and main file name MUST match. Keep tests next to the unit.

## Component Rules (MUST)

- One component = one clear responsibility.
- Do not create large monolithic components.
- Split when a component does 2+ of: data orchestration, complex state, heavy markup sections, multiple UI sub-areas.
- Props MUST be fully typed. Prefer explicit props over large untyped objects.
- Shareable/restylable components MUST export their props type (e.g. `export type ButtonProps = ...`).

## Shareable Component Styling (MUST when shareable/restylable)

Apply this to components meant to be reused/restyled (e.g. `common/components/Button`, or a reusable feature component like `LikeButton`). Do not force it for one-off, single-use components.

- **Class contract**: base class is namespaced `<prefix>-<Component>` (UI library: library name, e.g. `dodo-ui-Button`; app: project/app prefix, e.g. `app-Button`). Never use an unprefixed global base class for shareable components.
- **Modifiers**: separate classes, `property--value` for enums/multi-values (`color--primary`, `size--normal`, `roundness--2`); plain flags for booleans (`compact`, `outline`). Selectors MUST be anchored to the base class (e.g. `.app-Button.color--primary`).
- **No subpart `__` convention**: if a subpart needs its own styling contract, make it its own component with its own prefixed class.
- **Files**: plain `Component.scss` next to `Component.svelte` (not module). Import it in the component (`import './Component.scss';`).
- **Layers**: declare global layer order once in `common/styles/layers.scss` (example: `@layer reset, tokens, base, components, utilities;`) and import it at the app entry. Component SCSS uses the layer: `@layer components { .app-Button { ... } }`.
- **Component API**: always render base class + modifiers + caller `class` (default `''`); forward rest props/attributes.
- **Guardrails**: anchor every selector to the base class; keep specificity low; no loose/global selectors; keep component-specific styles next to component; shared tokens/resets/mixins go in `common/styles/` or `<feature>/styles/`.

## Decision Guide

- UI -> `components/`
- Reactive state -> `store/`
- Persistence/IndexedDB -> `db/` (app-level -> `common/db/`)
- Workflow/side-effect orchestration -> `logic/`
- Validation -> `validation/`
- Types/interfaces -> `types/`
- Fixed values -> `constants/`
- Options/labels/form/chart config -> `config/`
- Pure helper -> `utils/`
- Feature-specific asset -> `resources/`
- External API call -> `api/`
- Storybook/test data -> `mocks/`
- Server-only code -> `src/lib/server/` (app-level) or `<feature>/server/` (feature-level)
- Shared styles/tokens/resets/mixins -> `common/styles/` or `<feature>/styles/`
- Not owned by one feature -> `common/`

## Svelte Quality (MUST)

- Add Storybook stories/docs for components, based on props (especially reusable/common UI).
- Write tests for relevant behavior:
  - `utils/`, `validation/`, `logic/`: unit tests required when behavior is non-trivial.
  - `store/`, `db/` workflows: tests required when behavior is non-trivial.
  - Components: interaction/unit tests for important behavior where appropriate.
- Prefer Vitest for SvelteKit/Vite projects.
- Run relevant checks after changes (`check`, `lint`, `test`, `build` as applicable).

## Definition of Done (Svelte) (MUST)

A project/feature is done only when:

- [ ] Runs locally with documented commands.
- [ ] Structure matches these rules.
- [ ] No cross-feature deep imports; `common/` does not import features.
- [ ] No unused scaffold/dead code/secrets.
- [ ] Type checks/lint/tests/build pass as applicable.
- [ ] Components are split appropriately and have JSDoc/TSDoc + Storybook docs where expected.
- [ ] Relevant tests exist and pass.
- [ ] Loading/error/empty states handled where relevant.
- [ ] README explains start/build.
