# UI Library Plan (Locked)

> Status: **PLAN ONLY — no implementation started.**  
> Purpose: handoff-safe spec to continue on another PC.

## 0) Goal

Build a small internal UI library (Radix-inspired consistency, Bits UI behavior) so the whole app is composed from shared primitives with token-driven styling. Changing theme/primary/spacing/typography should be low-effort and centralized.

**References (inspiration/model):**

- Radix Themes Playground/docs (consistency model): https://www.radix-ui.com/themes/playground, https://www.radix-ui.com/themes/docs/components/button
- Bits UI (headless Svelte primitives to wrap): https://bits-ui.com/docs/introduction

**Repo rules (must hold):** `#lib` imports (no `$lib/`), Svelte 5 + TypeScript + SCSS, Hashira structure (`src/lib/common/ui/components/*`), semantic tokens only, no hardcoded values, no inline SVG (use `#lib/common/ui/components/icons/*`), Storybook Svelte CSF stories (`*.stories.svelte`, `defineMeta`), `/ui-review` after UI changes.

---

## 1) Design-token system (foundation)

### 1.1 Token layers (no raw values in components)

1. **Palette tokens (Radix Colors / hue scales)** — raw color scales per hue, light + dark (e.g. slate/gray + accent hues). Source of truth for color values.
2. **Semantic intent tokens (what components use)** — map intent/role -> palette steps. **Swap rule:** changing primary = remap `primary` to a different hue in one theme/token file; no component changes.
3. **Component tokens (only when needed)** — small aliases like `--button-*` mapping to semantic tokens.

Components/features reference **semantic tokens only** (never a hue name, never hex in components).

### 1.2 Spacing (base + calc + shorthands) — locked

```css
--space-base: 8px;
--space-0: 0;
--space-05: calc(var(--space-base) * 0.5); /* 4 */
--space-1: var(--space-base); /* 8 */
--space-2: calc(var(--space-base) * 2); /* 16 */
--space-3: calc(var(--space-base) * 3); /* 24 */
--space-4: calc(var(--space-base) * 4); /* 32 */
--space-5: calc(var(--space-base) * 5); /* 40 */
--space-6: calc(var(--space-base) * 6); /* 48 */
```

- Components use `--space-*` only (no raw px spacing). Changing density/rhythm = adjust `--space-base` (or the scale) in one place.

### 1.3 Z-index (semantic layers, tokenized) — locked

```css
--z-base: 0;
--z-raised: 1; /* cards */
--z-sticky: 10; /* sticky headers/toolbars */
--z-dropdown: 20; /* menus/select/popover */
--z-overlay: 30; /* backdrops */
--z-modal: 40; /* dialogs/modals/sidepanels */
--z-toast: 50; /* toasts */
--z-tooltip: 60; /* tooltips */
```

- Components use semantic z-index tokens only (no magic numbers). Layers ordered by role.

### 1.4 Token categories (all tokenized)

| Category              | Tokens (examples)                                                                                                                            | Rule                                         |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| Color / intent        | `neutral, primary, danger, warning, success, info` × roles (`bg/fg/border/hover/active/subtle/solid/soft/surface/outline/ghost`, focus ring) | intent × variant × state resolved by tokens  |
| Surfaces/text/border  | `--bg-app/subtle/elevated/overlay/ui/ui-hover`, `--text/strong/muted/inverse/link`, `--border-subtle/default/strong`                         | semantic only                                |
| Spacing               | `--space-*` (base+calc)                                                                                                                      | no arbitrary spacing in components           |
| Radii                 | `--radius-none,xs,sm,md,lg,full`                                                                                                             | tokenized per component/size                 |
| Typography            | `--font-sans` (Raleway), `--text-xs/sm/md/lg/xl/2xl`, `--leading-tight/normal/relaxed`, `--weight-regular/medium/semibold/bold`, tracking    | no per-component font sizes                  |
| Control sizes         | `--control-h/p-x/p-y/gap/text/radius` for `sm/md/lg/xl`                                                                                      | shared by Button/Input/Select/Segmented/etc. |
| Borders/outline/focus | `--border-w`, border colors, `--focus-ring-color/width/offset`, composed `--focus-ring`                                                      | one global focus treatment                   |
| Elevation/z/motion    | `--shadow-0..3`, `--z-*` semantic layers, `--duration-fast/normal`, `--ease-standard`, reduced-motion                                        | consistent overlays/motion                   |

### 1.5 Variant/color model (Radix-inspired) — locked

- Separate axes: **`color/intent`** × **`variant` (visual style)** × **`size`** × **`radius`** × **state**.
- `color/intent`: `neutral | primary | danger | warning | success | info`.
- `variant`: `solid | soft | surface | outline | ghost` (+ optional `classic` later) — Radix names/behavior.
- `size`: `sm | md | lg | xl` = Radix `1|2|3|4` mapping (`sm=1, md=2 default, lg=3, xl=4`); follow component-specific Radix range where relevant.
- `radius`: `none | sm | md | lg | full` (tokenized; default from theme).
- States: `default, hover, active, focus-visible, disabled, loading, invalid/read-only (fields), selected/pressed`.
- “Optional outline” is represented by `variant="outline"` (and borders by `surface/outline`), all token-driven.

---

## 2) Component architecture

- **Location:** `src/lib/common/ui/components/<Name>/` (+ `icons/`, optional `tokens/`/styles).
- **API style:** small, typed props; `class` passthrough; snippets/slots for icons/content; no feature logic.
- **Bits UI wrapping:** wrap Bits headless primitives for behavior/a11y/keyboard; our layer applies tokens/classes/variants. Features do not import Bits directly for standard controls.
- **Story per component:** Svelte CSF (`*.stories.svelte`, `defineMeta`), showing variant/size/color/state matrices.

---

## 3) Bits UI usage (locked)

Wrap in our components; features don’t import Bits directly.

### Use Bits UI (interactive/behavior/a11y)

| Our component                                                   | Bits UI component              | Notes                                                                                                      |
| --------------------------------------------------------------- | ------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| `Button`                                                        | `Button`                       | use Bits UI Button                                                                                         |
| `IconButton`                                                    | `Button`                       | same base + icon-only/aria-label                                                                           |
| `Toggle` / pressed buttons                                      | `Toggle`                       | pressed state                                                                                              |
| `ToggleGroup` / `Segmented`                                     | `Toggle Group` / `Radio Group` | segmented selection                                                                                        |
| `Dialog` / `Modal`                                              | `Dialog`                       | consolidate Modal into Dialog                                                                              |
| `AlertDialog` (confirm)                                         | `Alert Dialog`                 | destructive/confirm actions                                                                                |
| `Popover`                                                       | `Popover`                      | pickers/menus                                                                                              |
| `Tooltip`                                                       | `Tooltip`                      | hints                                                                                                      |
| `DropdownMenu`                                                  | `Dropdown Menu`                | row/context menus                                                                                          |
| `ContextMenu`                                                   | `Context Menu`                 | optional/future                                                                                            |
| `Select`                                                        | `Select`                       | replace native select                                                                                      |
| `Combobox`                                                      | `Combobox`                     | searchable select (future)                                                                                 |
| `Command` palette                                               | `Command` + `Dialog`           | search/add pickers                                                                                         |
| `Tabs`                                                          | `Tabs`                         | sections                                                                                                   |
| `Checkbox`                                                      | `Checkbox`                     | flags/filters                                                                                              |
| `RadioGroup`                                                    | `Radio Group`                  | exclusive choices (import mode etc.)                                                                       |
| `Switch`                                                        | `Switch`                       | settings toggles                                                                                           |
| `Slider`                                                        | `Slider`                       | zoom/ranges                                                                                                |
| `Progress`                                                      | `Progress`                     | progress (planned)                                                                                         |
| `Meter`                                                         | `Meter`                        | value-in-range (planned). **Use for compare-card year/age/gap meter**; also admin stats/load states later. |
| `ScrollArea`                                                    | `Scroll Area`                  | long lists/panels                                                                                          |
| `Accordion` / `Collapsible`                                     | `Accordion` / `Collapsible`    | dense sections                                                                                             |
| `Separator`                                                     | `Separator`                    | dividers                                                                                                   |
| `Label`                                                         | `Label`                        | form labeling                                                                                              |
| `Avatar`                                                        | `Avatar`                       | if needed                                                                                                  |
| `Toolbar`                                                       | `Toolbar`                      | action bars (future)                                                                                       |
| `Pagination`                                                    | `Pagination`                   | future                                                                                                     |
| `PIN Input` / Date/Time/Range fields                            | Bits counterparts              | only when needed                                                                                           |
| `Link Preview` / `Menubar` / `Navigation Menu` / `Rating Group` | Bits counterparts              | future/only if needed                                                                                      |

### Token-only (no Bits UI needed; plain Svelte + tokens)

| Our component                                                      | Why                                                                         |
| ------------------------------------------------------------------ | --------------------------------------------------------------------------- |
| `Card`                                                             | layout/surface                                                              |
| `Badge` / `Chip` / `Tag`                                           | display                                                                     |
| `Alert` / `InlineNotice`                                           | display (unless dismissible behavior needs primitives)                      |
| `EmptyState`                                                       | layout/display                                                              |
| `Skeleton` / `Spinner`                                             | visual                                                                      |
| `Kbd`                                                              | display                                                                     |
| `Field` / form layout helpers                                      | composition                                                                 |
| `Text`/heading helpers (optional)                                  | typography                                                                  |
| `Icon` (existing tokens)                                           | SVG wrapper                                                                 |
| `ButtonGroup`                                                      | layout wrapper (buttons inside use Bits)                                    |
| `Table` (Root/Header/Body/Row/Cell/ColumnHeaderCell/RowHeaderCell) | semantic table structure; Radix-Themes-inspired API (`size`, `variant=ghost | surface`), token-only styling. Use TanStack Table (Svelte) for headless sorting/selection/state when needed; use TanStack Virtual for large/virtualized rows. |

**Rule:** if Bits UI has a matching primitive for an interactive pattern, use it; if it’s purely presentational, build token-only. All wrapped under `#lib/common/ui/components/*` with our token/variant/size/intent API.

---

## 4) Component inventory (audit + roadmap)

### 4.1 Existing (audit/refactor to token+axis model)

| Component    | Base                   | Status/action              | Standard props/variants                                                                                |
| ------------ | ---------------------- | -------------------------- | ------------------------------------------------------------------------------------------------------ |
| Button       | Bits `Button`          | refactor                   | intent, variant solid/soft/surface/outline/ghost, size sm-xl, loading, disabled, fullWidth, icon slots |
| IconButton   | Bits `Button`          | refactor                   | same + required `aria-label`, `pressed`                                                                |
| ButtonGroup  | none                   | refactor                   | size, attached, orientation                                                                            |
| Modal/Dialog | Bits `Dialog`          | consolidate (one `Dialog`) | open, title/description, size, dismissible                                                             |
| Select       | Bits `Select`          | refactor                   | size, intent/invalid, placeholder, disabled, fullWidth                                                 |
| SearchInput  | native                 | refactor                   | size, clearable, icon, disabled                                                                        |
| Segmented    | ToggleGroup/RadioGroup | refactor                   | size, intent, options, disabled                                                                        |
| Switch       | Bits `Switch`          | refactor                   | size, intent, checked, disabled, label                                                                 |
| Slider       | Bits `Slider`          | refactor                   | size, intent, min/max/step, disabled                                                                   |
| Tooltip      | Bits `Tooltip`         | refactor                   | side, delay                                                                                            |
| SidePanel    | custom                 | refactor to tokens         | side, open, width                                                                                      |
| Separator    | Bits `Separator`       | refactor                   | orientation                                                                                            |
| Icon         | tokens                 | keep/extend                | name/role, size, tone                                                                                  |

### 4.2 Add (as needed)

- Forms: `Input/TextField`, `Textarea`, `Field`(label/help/error/required), `Checkbox`, `RadioGroup`, `Label`.
- Display/feedback: `Badge/Chip/Tag`, `Alert/InlineNotice`, `Toast/Toaster`, `Card`, `EmptyState`, `Skeleton`, `Spinner`, `Kbd`.
- Navigation/overlay: `Tabs`, `DropdownMenu`, `Popover`, `Command` palette wrapper, `ScrollArea`, `Accordion/Collapsible`.
- Data viz/control: `Progress`, `Meter` (compare-card year meter).
- Data/table: `Table` family (Radix-style parts + token variants/sizes). Pair with TanStack Table (`@tanstack/svelte-table` / table-core) for headless table logic and TanStack Virtual (`@tanstack/svelte-virtual`, already used) for virtualized rows. Provide a simple non-virtual Table first; add a virtualized table pattern/wrapper for admin-scale lists.
  - **Resizable columns** (MUI Data Table/DataGrid-style UX reference): support column resizing (drag handle on header cell), min/max widths, and persisted/layout-stable widths where useful. Use for admin lists and compare-card tables. TanStack Table column sizing APIs are the preferred headless mechanism when TanStack Table is used.

### 4.3 Feature audit targets (consumers to migrate)

- `src/lib/admin/components/*` (tables, toolbar, editor dialog, panel) — replace raw inputs/buttons/selects/dialog patterns with UI primitives.
- `src/lib/timeline/components/*` (controls, details, compare, command palette, settings) — same.
- `src/routes/*` — page-only layout; no raw control styling.

---

## 5) `/ui-showcase` page (dev-only)

- **Route:** `src/routes/ui-showcase/+page.svelte` (dev-only guard / noindex), linked only for dev.
- **Content (Radix-playground-style matrices):**
  1. Token reference: color intents (neutral/primary/danger/warning/success/info), spacing scale, type scale, radii, shadows, focus ring, control sizes, z-index layers.
  2. Per-component sections: `intent × variant × size` matrices + states (default/hover/focus-visible/disabled/loading/invalid/selected/pressed) + light/dark surface.
  3. Real compositions: form row, toolbar, dialog, filter bar, table action row, empty state, compare year-meter (`Meter/Progress`).
- **Behavior:** local/mock state only; no business data; fast/static; section nav index.

---

## 6) Audit & migration process

1. **Inventory audit** — list raw `<button|input|select|textarea>` / ad-hoc dialogs/colors/px values in routes + feature components; map each to a UI primitive (or “keep as one-off” with reason).
2. **Token foundation** — add palette + semantic intent tokens + spacing/type/radii/control-size/focus/shadow/motion + z-index tokens; wire light/dark/system.
3. **Build/refactor primitives** — highest reuse first: Button/IconButton/Input/Textarea/Field/Select/Checkbox/Switch/Badge/Dialog/Tooltip/Toast/Progress/Meter.
4. **Migrate consumers** — Admin first, then Timeline; behavior-preserving.
5. **Showcase + stories** — add/extend Svelte CSF stories and `/ui-showcase` matrices per component.
6. **QA gate** — `pnpm run format && pnpm run lint && pnpm run check && pnpm run test`; manual dark/light; `/ui-review` after UI changes.

**Acceptance criteria**

- No raw hex/px font-size/spacing in `common/ui/components` (except token defs / 1px / SVG geometry).
- Primary/intent color change = one token mapping change.
- Every UI primitive has a story and a showcase section with variant/size/state matrix.
- Features use shared primitives; keyboard/focus/a11y intact (Bits UI where applicable).

---

## 7) Suggested TASKS.md breakdown (when picked up, one by one)

- [ ] **UI-1 Tokens foundation:** Radix palette + semantic intent mapping (`neutral/primary/danger/warning/success/info`) + spacing(base/calc/shorthands) + type/radii/control-size/focus/shadow/motion + z-index tokens; light/dark/system.
- [ ] **UI-2 Button/IconButton/ButtonGroup:** Bits UI Button; `intent × variant(solid/soft/surface/outline/ghost) × size(sm-xl) × state` + stories.
- [ ] **UI-3 Form primitives:** Field, Input/TextField, Textarea, SearchInput, Checkbox, RadioGroup, Switch (tokenized sizes/states).
- [ ] **UI-4 Overlay/selection primitives:** Dialog(Modal), Select, Tooltip, Popover/DropdownMenu, Tabs/Segmented (Bits-wrapped).
- [ ] **UI-5 Feedback/display:** Badge/Chip, Alert, Toast, EmptyState, Skeleton/Spinner, Kbd, Card, Progress, Meter.
- [ ] **UI-5b Table:** Radix-style Table parts (`Root/Header/Body/Row/Cell/ColumnHeaderCell/RowHeaderCell`, size/variant) + TanStack Table (Svelte) for headless logic + TanStack Virtual for virtualized rows. Resizable columns (drag handles, min/max width) for admin panel and compare card.
- [ ] **UI-6 Audit + migrate Admin:** replace raw controls with primitives.
- [ ] **UI-7 Audit + migrate Timeline:** replace raw controls with primitives (incl. compare-card year meter -> Meter/Progress).
- [ ] **UI-8 `/ui-showcase` page:** token reference + component matrices + compositions (dev-only).
- [ ] **UI-9 QA pass:** a11y/focus/dark-light/visual consistency + tests/lint/check.
