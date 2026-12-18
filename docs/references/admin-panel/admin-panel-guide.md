# Admin panel: guide for AI assistants

Single file: `admin-panel.html` (plain HTML + CSS + vanilla JS, no build step, no dependencies). The code has numbered, commented sections.

## What's what on screen

```
+--------------------------------------------------------+
| HEADER   "Admin"                       [Toggle theme]  |  <- top bar, sticky
+-----------+--------------------------------------------+
| SIDEBAR   |  PAGE AREA (main)                          |
| (drawer)  |  page title + action button                |
|           |  +--------------------------------------+  |
| Users     |  | PANEL (card that fills the width)    |  |
| Orders    |  |  table  or  form                     |  |
|           |  +--------------------------------------+  |
+-----------+--------------------------------------------+
```

- **Header** (`header.top`): full-width bar at the top with the title "Admin" on the left and the theme toggle on the right. Stays visible when scrolling.
- **Sidebar / drawer** (`aside` with `nav#nav`): left column with the section links (Users, Orders). The current section is highlighted. On screens under 860px wide it becomes a horizontal strip under the header.
- **Page area** (`main#view`): everything that changes between pages is rendered here.
- **Page background**: the very back layer. It is the darkest layer in dark theme and the lightest in light theme. The header, sidebar and panels sit on top and are a shade different so they stand out.
- **Panel** (`.panel`): the card that holds the table or form. It stretches across the whole page area.
- **Page title row** (`.head`): page title on the left, main action button (for example "New user") on the right.
- **Toast** (`.toast`): small message at the bottom right after saving, creating or deleting.

## Pages

Each section (users, orders) has three pages. All are generated from one config object, `R`.

| Page | URL hash | What it shows |
|---|---|---|
| List | `#users`, `#orders` | Full-width table with search and a status filter. Clicking a row opens the detail page. |
| Detail / edit | `#user-3`, `#order-2` | Full-page form in a multi-column grid with Save changes and Delete. Delete asks for a second click. |
| Create | `#new-user`, `#new-order` | The same full-page form, empty, with a Create button. |

An unknown hash falls back to `#users`.

## How to change things

- **Add a section** (for example Products): add one entry to `R`. It defines the fields, table columns, status field and starting data. The sidebar link and all three pages appear automatically.
- **Change table columns**: edit `cols` in that section's entry.
- **Change form fields**: edit `fields` (type is `text`, `email`, `number` or `select`; selects need `o` for options).
- **Badge colors**: edit the `TONE` map (value to green, amber or red).
- **Real backend**: data is in memory and resets on reload. Replace the reads and writes of `res.data` inside `list()` and `form()` with API calls.

## Rules to keep

- Colors come from CSS variables. Use them instead of raw hex values so light and dark themes keep working.
- Escape any inserted text with `esc()`.
- No `alert`, `confirm` or `prompt` (they don't work in hosted pages). Use the toast, or a click-twice pattern like Delete.
- URL hashes must be plain names such as `#user-3`. Don't use `#/path` or `?query`. Avoid `#settings`, which is reserved by the host page.
