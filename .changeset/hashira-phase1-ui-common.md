---
"history-of-v1": patch
---

Refactor shared UI structure to follow Hashira boundaries (Phase 1): moved top-level `ui/` into `common/components`, split app stores into state-only `common/store/*` and side-effect logic in `common/logic/*` (theme, motion, grid, density, toast), and updated imports.
