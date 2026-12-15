# Timeline design system (for AI)

Build every screen from `tokens.css` and `components.css`. Do not invent colors, radii, shadows or sizes.

## Files

- `tokens.css`: Radix Colors 3.x (sRGB, plus Display P3 for wide-gamut screens), semantic tokens, spacing, radius, type, sizes, motion. Light, dark and system.
- `components.css`: `.btn`, `.icon-btn`, `.group`, `.seg`, `.switch`, `.field`, `.chip`, `.pill`, `.panel`, `.kbd`, `dialog.modal`, tooltips.
- `design-tokens.json`: the same tokens in W3C design-token format (primitive colors carry dark, p3 and dark-p3 in `$extensions.mode`).

## Rules

1. Use only semantic tokens in components: `var(--surface)`, `var(--ink)`, `var(--accent)`. Never use raw steps like `--sand-6` or hex values.
2. Neutrals are Radix **sand**. Accent is **orange** and is used sparingly: the primary button, a switch that is on, the focus ring, and selected borders. Events are **tomato**. Era tabs use `--e1` to `--e4`.
3. Selected states use a soft fill: `--accent-bg` with `--accent-bd` border and `--accent-ink` text. Do not fill large areas with `--accent`.
4. Theme: set `data-theme="light"` or `"dark"` on `:root`; remove the attribute to follow the system. Wide-gamut P3 values apply automatically via `@media (color-gamut: p3)`.
5. Font is Raleway (500 body, 600 emphasis, 700 titles). Sentence case. No all-caps labels.
6. Radius: controls 8px, fields and groups 10px, panels 12px, modals 16px. Control height 36px (30px small, 38px fields).
7. Icons: Lucide-style, 24px viewBox, stroke 1.75, round caps, class `.icon` (18px). Icon-only buttons need `aria-label` and `data-tip`.
8. Spacing uses the 4px scale (`--space-1` to `--space-12`).
9. Motion: `--dur-fast`, `--dur`, `--dur-slow` with `--ease`. Respect `prefers-reduced-motion` and `data-motion="reduce"` (already handled in components.css).
10. Every interactive element needs a visible `:focus-visible` outline (`2px solid var(--accent)`).

## Semantic color tokens

| Token          | Source          | Use                                   |
| -------------- | --------------- | ------------------------------------- |
| `--bg`         | Radix sand-1    | Page background                       |
| `--surface`    | Radix sand-2    | Cards, modals, inputs, buttons        |
| `--hover`      | Radix sand-3    | Hover fill, era bars, segmented track |
| `--active`     | Radix sand-4    | Pressed fill, switch off track        |
| `--grid`       | Radix sand-4    | Gridlines                             |
| `--bd`         | Radix sand-6    | Default border                        |
| `--bd-strong`  | Radix sand-7    | Hover border                          |
| `--bd-hover`   | Radix sand-8    | Strong hover border                   |
| `--line`       | Radix sand-9    | Axis and tick lines                   |
| `--mute`       | Radix sand-11   | Secondary text                        |
| `--ink`        | Radix sand-12   | Primary text                          |
| `--era`        | Radix sand-3    | Era bar fill                          |
| `--accent`     | Radix orange-9  | Primary action, switch on, focus ring |
| `--accent-hi`  | Radix orange-10 | Primary hover                         |
| `--accent-bg`  | Radix orange-3  | Selected or pressed fill              |
| `--accent-bd`  | Radix orange-8  | Selected border                       |
| `--accent-ink` | Radix orange-11 | Text on accent-bg                     |
| `--event`      | Radix tomato-9  | Event dots and labels                 |
| `--event-bg`   | Radix tomato-3  | Event chip fill                       |
| `--event-ink`  | Radix tomato-11 | Event chip text                       |
| `--e1`         | Radix blue-9    | Era tab 1                             |
| `--e2`         | Radix grass-9   | Era tab 2                             |
| `--e3`         | Radix plum-9    | Era tab 3                             |
| `--e4`         | Radix amber-9   | Era tab 4                             |

## Other tokens

- Space: 4, 8, 12, 16, 20, 24, 32, 40, 48 px
- Type: 12, 13, 14, 16, 17, 22, 26, 30 px (`--text-xs` to `--text-3xl`)
- Layers: `--z-bar` 3, `--z-pop` 10, `--z-tip` 30
- Shadows: `--shadow-1` (controls), `--shadow-2` (panels, modals)
