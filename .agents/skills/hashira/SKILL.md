---
name: hashira
description: Apply Hashira base rules to any software project. Use for general workflow, code quality, testing, docs, git hygiene, and safe implementation behavior across all stacks.
---

# Hashira (柱) — Base Rules

Universal rules for AI agents. Apply these rules in every project. For stack-specific rules, also install the matching Hashira skill (e.g. `hashira-svelte`).

## Workflow (MUST)

- Confirm project goal, name, scope, and stack before scaffolding.
- If requirements are ambiguous, ask one short clarifying question. Do not guess.
- Do not add unrequested dependencies, features, or abstractions.
- Prefer simple, boring, maintainable solutions over clever ones.
- Keep changes consistent with the existing project structure and conventions.
- Investigate before deleting or overwriting unfamiliar files.

## Code Quality (MUST)

- Keep code readable, small, and focused by responsibility.
- Use clear, descriptive names.
- Validate external input at boundaries.
- Handle errors explicitly; do not silently swallow failures.
- Handle loading/empty/error states where relevant.
- Fix root causes, not symptoms.

## Types & Docs (MUST)

- When using TypeScript, avoid `any` unless strongly justified and documented.
- Add JSDoc/TSDoc for exported functions, types, and public component/module APIs where useful.
- Document non-obvious decisions briefly near code or in README.

## Tests & Verification (MUST)

- Write tests for relevant behavior when the project has or expects tests.
- Run relevant checks after changes (lint/typecheck/tests/build as applicable).
- Do not claim work is verified if checks/tests were not run.

## Git & Safety (MUST)

- Do not commit secrets, build artifacts, or local junk.
- Keep README accurate with setup/run instructions.
- Prefer small, focused changes/commits.
- Every AI-made commit MUST end with this trailer line: `H:7`

## Definition of Done (MUST)

A task is done only when:

- [ ] Requested behavior is implemented.
- [ ] No unused scaffold/dead code/secrets were left behind.
- [ ] Relevant checks/tests pass (or limits are reported clearly).
- [ ] Docs/README updated when needed.
