# xdev-ui

Design system and React component package (`@xdev-asia/ui`) for xDev: the desktop workspace where coding agents (Claude, Codex, custom profiles) run in local terminals beside docs, changes, tasks and kits. Built from `xdev-asia/xdev`: `apps/desktop/src/styles/*.css`, `apps/desktop/src/components/ActivityBar.tsx`, `packages/ui/tokens.json` and `docs/brand/`.

## Content fundamentals

- **Terse and technical.** Labels are verbs or nouns, sentence case: "Create session", "Kill session", "Changes (7)".
- **Name the object.** "Kill session fix-auth-redirect?", not "Are you sure?".
- **Say the consequence, not the mechanism.** "Uncommitted changes stay in the worktree."
- **Bilingual.** Every string ships in English and Vietnamese (`en`, `vi`). Roboto carries Vietnamese diacritics; keep labels short enough to survive a 30% longer translation.
- **Identifiers stay literal.** Branches, paths, commands and counts are set in mono and never translated; wrap brand names, paths and codes in `translate="no"` so browser translation leaves them alone.
- **No exclamation marks, no emoji in UI chrome.**
- **Speak to the person.** Second person and active voice: "Get a link by email", not "We will email you" or "A link will be sent".
- **Typography marks.** The ellipsis is one character, `…`, never three dots. Text for a wait ends with it ("Loading…", "Saving…"), and so does a placeholder, which shows an example rather than repeating the label ("Name, path or code…"). Keep a number and its unit together with a no-break space ("10&nbsp;MB").
- **Where other guides differ.** Some guides (Vercel's Web Interface Guidelines, Chicago style) ask for Title Case on buttons and headings; xDev keeps sentence case everywhere.

## Visual foundations

### Two token layers
| layer | names | where |
|---|---|---|
| Graphite (workspace) | `bg-0…bg-3`, `line`, `text-1…3`, `accent`, `ok`, `warn`, `danger`, `signal`, `violet`, `orange` | the desktop shell: panes, tabs, terminals, menus |
| Semantic (`@xdev/ui`) | `x-color-bg`, `x-color-panel`, `x-color-surface`, `x-color-ink`, `x-color-accent`, … | docs app, site, dialogs, shared components |

Inside a workspace surface, `.x-ws` remaps the semantic layer onto graphite, so one component works in both places.

### Grounds (opt-in)
A product with its own look sets `data-ground="<id>"` next to `data-theme` on `<html>`. A ground re-points tokens (colours, and for `ocean` also font, radii and button depth) in both themes; set it on `<html>` so the `--type-*` shorthands pick up its font; a pane that sets its own `data-theme` inside it (a light sidebar, a dark preview) keeps the ground's values for that theme. Status colours, the cyan focus ring and the brand never move. Grounds live in `tokens.json` under `color.grounds`.

| ground | for | values |
|---|---|---|
| `navy` | ai-router | greys point at the `x-color-*` navy ramp (`bg-0` = `x-color-bg`, `bg-2` = `x-color-surface`, `line` = `x-color-line`); `text-3` is 4.5:1 or more on every step in both themes |
| `fold` | ui.xdev.asia, the admin showcase | the logo's cobalt on blue-ink greys: accent `#2a50dc` light and `#4169ec` dark (white text 6.40:1 and 4.71:1). In light the page is tinted (`bg-0` `#eef1f8`) and panels, cards and fields are white; in dark each step up is lighter (`bg-0` `#0d1226`, `bg-1` `#141b34`, `bg-2` `#192140`, `bg-3` `#1f2847`). A disabled field is `bg-3`. Flat buttons, radii `x-radius-md` 8px and `x-radius-lg` 12px. Text 4.5:1, `line-strong` 3:1 and links 4.5:1 on every step (tested) |
| `ocean` | a product that wants the azure look | the look of the MUI site: azure accent `#0073e6` (white text 4.57:1), blue-grey greys (hue 210, 14% saturation), a white light mode with `x-color-bg` `#ffffff`. Moves the workspace greys, `accent` and the semantic `x-color-*` surfaces, ink, lines and accent; text 4.5:1, `line-strong` 3:1 and links 4.5:1 on every step (tested). Keeps the body font (Roboto). Also sets radii `x-radius-md` 10px / `radius-l` 12px, and a soft inset highlight on buttons (`--x-shadow-btn`, `--x-shadow-btn-quiet`; `none` by default) |
| `portal` | dense operations portals (back office, clinic, service desk), usually with `data-density="compact"` | a grey canvas (`bg-0` `#e6ebf1` in light) with white panels and menus (`bg-1`), so regions read without shadows; deep teal accent `#0b7285` light and `#0c8097` dark (white text 5.59:1 and 4.62:1); radii 4px (`x-radius-lg` 6px). Fields take the panel's colour, a disabled one is grey (`bg-3`), and a required one that is empty or not valid yet is tinted (`--x-field-required-bg`) beside its asterisk. `text-3` keeps 4.5:1 and `line-strong` 3:1 on every step |

### Density (opt-in)
A product people work in all day sets `data-density="<id>"` next to `data-theme` (and any ground) on `<html>`, so menus and dialogs, which render into `<body>`, follow it too. A density changes sizes only, the same in every theme. Without the attribute nothing changes. Densities live in `tokens.json` under `density`; `src/styles/density.css` holds the rules that read them.

| density | for | what changes |
|---|---|---|
| `compact` | dense operations portals: intake, billing, approvals, service desk | buttons, icon buttons, fields and selects 28px (`--x-control-h`); table header and one-line rows 36px (`--x-row-h`); `Card` and `FormSection` padding 12px (`--x-panel-pad`); `DescriptionList` rows 4px padding and 13px text; `Textarea` 56px or taller; form rows 8px apart (`--x-form-gap`) and columns 16px; the label column of `FormSection labelSide="start"` 112px (`--x-label-w`); padding of the `AppShell` main region 8px at every width (`--x-shell-pad`); top bar 40px (`--h-header`) |

- **Touch keeps 44px.** Under `pointer: coarse` the control and row heights do not apply, so the hit areas in Responsive hold. Paddings and gaps still tighten.
- A `Button`, `IconButton` or `Select` with `size="sm"` keeps its own size.
- A read-only `Field` or `Textarea` loses its box and reads as text, so it is never taken for a disabled one.
- Do not use it for sign-in, settings, pages people visit now and then, or phone-first pages. Use one density per app area and never mix two on one screen.
- Set it on `<html>` only. There is no value that turns it off again for part of a page.
- It pairs with the `portal` ground and `ActionBar`; each also works alone.

### Rules
### Materials (opt-in)
A product that wants depth sets `data-material="<id>"` next to `data-theme` (and any ground) on `<html>`. Materials live in `tokens.json` under `color.materials`; `scripts/build-tokens.mjs` re-points the surface steps of each theme to translucent versions of that theme's own values, and `src/styles/glass.css` adds what tokens cannot.

| material | for | what changes |
|---|---|---|
| `glass` | AI Studio | `bg-0` and `x-color-bg` are transparent over a backdrop picture (`--x-glass-backdrop`, the app sets `url(...)` per theme); `bg-1…3`, `term`, `side-tint` and the `x-color-panel/surface` steps are translucent; `line` is the glass edge. Cards, stat tiles and tables get a specular top edge (`--x-glass-highlight`) and a soft lift (`--x-glass-lift`). Floating layers and sticky bars over text blur what is behind them (`--x-glass-blur`, `--x-glass-saturate`). |

- The backdrop must be soft and low in detail: cards do not blur (a grid of cards would be one compositing pass each), so a busy picture shows through them. Check text contrast over the brightest and darkest part of the picture in both themes.
- Under `prefers-reduced-transparency: reduce`, where `backdrop-filter` is missing, and in forced colours the surfaces are opaque again and nothing blurs. The blur is never animated.
- The material overrides a ground's surface steps; status colours, the accent, the cyan focus ring and the brand never move.

- **Dark first.** `dark` is the default theme; `light` mirrors every token. Previews render dark; toggle the theme to check light.
- **Hairlines, not shadows.** Separation is a 1px `--line`. Shadows (`--shadow-menu`, `--shadow-dialog`) are only for floating layers: menus, dialogs, the palette.
- **Tint, border or dot for state.** Never a coloured left stripe on a rounded card or row.
- **4px grid.** Spacing `--x-space-1…8` = 4, 8, 12, 16, 24, 32px. Fixed chrome: header 38px, footer 26px, sidebar 296px, side panel 300px.
- **Radius.** Small and quiet. Workspace: `radius-s` 4px (tags, chips, menu items), `radius-m` 6px (icon buttons, fields, palette), `radius-l` 8px (menus, toasts). Semantic: `x-radius-sm` 4px (keys, dialog inputs), `x-radius-md` 8px (buttons), `x-radius-lg` 12px (banners, activity items).
- **One accent.** `--accent` / `--x-color-accent` blue marks the current thing: primary button, pressed segment, selected tab, current app. Cyan `--x-color-signal` is the focus ring only.
- **Motion.** State changes are instant: typing, choosing a row, tabs, sorting, shortcuts. Only what arrives over the page moves (`--x-motion-small` 120ms for menus, `--x-motion-panel` 180ms for drawers and the folding sidebar), and the rows of a short list may travel to a new place (`useRowTravel`). A value that changed by itself is marked with a tint that fades (`--x-motion-mark`), never counted up. Loops mean "working" and stop with the work. Nothing travels under `prefers-reduced-motion`.
- **Type.** Roboto for interface text (13px controls and menus, 14px body, 18px dialog titles); JetBrains Mono for code, paths, counts and keys (10–12px).
- **Contrast.** `text-3` is the quietest text step (timestamps, counts, placeholders, hints). It is still 4.5:1 on every workspace ground in both themes, so it may carry text a user reads. Use `--line-strong` (at least 3:1) for the edge of a control that has no other boundary; `--line` stays a decorative hairline between regions.

## Languages and fonts

Roboto (`fonts.css`) draws English, Vietnamese, Russian and Greek. It has no Thai, Khmer, Arabic, Hindi, Chinese, Japanese or Korean letters: without `languages.css` the browser picks a font the design never chose.

```tsx
import "@xdev-asia/ui/fonts.css";
import "@xdev-asia/ui/styles.css";
import "@xdev-asia/ui/languages.css";
```

`languages.css` picks the font by `lang`, gives Thai, Khmer, Arabic and Hindi taller lines, and drops their letter-spacing. It names fonts and does not load the Noto families. Link the one the page's language needs, or leave it out and the reader's system font is used:

```html
<html lang="th">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+Thai+Looped:wght@400;600;700&display=swap">
```

| `lang` | font | KB |
|---|---|---|
| `th` | Noto Sans Thai Looped | 22 |
| `km` | Noto Sans Khmer | 33 |
| `ar` | Noto Sans Arabic | 58 |
| `hi` | Noto Sans Devanagari | 59 |
| `ko` | Noto Sans KR | 106 |
| `ja` | Noto Sans JP | 557 |
| `zh-Hans`, `zh-CN`, `zh-SG` | Noto Sans SC | 782 |
| `zh-Hant`, `zh-TW`, `zh-HK`, `zh-MO` | Noto Sans TC | 874 |

KB: one page of 3,000 characters in one weight, from Google Fonts in December 2026. For Chinese and Japanese work tools prefer the system font: no link, no download.

- **Say the language.** `lang` on `<html>`, and again on a passage in another language. Plain `zh` picks no font: name the form, because the same character is drawn differently in each.
- **Whole pages, not parts.** Components take their font from `<html>`. A `lang` further in changes the font of plain text only.
- **Another font** for a language: set `--font-body` on `html[lang]:lang(th)`, never `font-family`; `:lang()` matches every element inside, codes included.
- **Mono is for codes, keys and figures.** JetBrains Mono has no letters for the languages above.
- **Vietnamese.** Heading line height 1.3 or more, no fixed height or `overflow: hidden` that hugs the letters, and no all capitals: marks stack on them.
- **Arabic.** Also set `dir="rtl"`. No italics. Wrap codes and prices in `<bdi>`.
- **Numbers, money and dates** go through `Intl` with the page's locale. Figures that are compared keep `font-variant-numeric: tabular-nums`.
- **Offline apps.** `languages.css` takes the Latin letters of Chinese and Japanese pages from Google Fonts, under the name `Roboto for Han`. Declare the same two `@font-face` rules with your own files after it.

## Iconography

- Line icons on a 24 grid, stroke `currentColor` 1.75, round caps and joins, no fills.
- 16px in controls, 20px in banners, 22px in the activity bar.
- The set: `docs changes tasks squads agents kit accounts terminal` (from ActivityBar.tsx) plus `warn close plus search more branch chevron-left chevron-right magnifier prompt folder file check alert warn-dash restore history bot download copy plug lock swap list-checks workflow`.
- Shell icons: `board` (kanban columns), `automation` (loop with a play mark), `panel-right` (right-docked panel), `split` (two panes), `sidebar-collapse` and `sidebar-expand` (the AppShell fold button: an arrow towards or away from the sidebar's edge), `inbox`, and `zap` (the bolt) for quick actions.
- Forms, feedback, media and tools: `save`, `thumbs-up`, `thumbs-down`, `volume`, `mic`, `paperclip`, `palette`, `hand` (pan), `cursor` (select), `wrench`, `building`, `pip` (picture-in-picture, a floating window). A group of people is `squads`.
- The brand mark (logo v12) is two folded blades that cross into an `x`. Your blade follows the surface colour; the agent side is always `--brand-agent` `#ff7a3d`; the core where they overlap is white. Sub-systems keep your blade and swap the agent side for their own shape (`BrandMark system="ui"`).

## Layout

- **One shell per app.** `AppShell` holds the brand, the `NavList` groups, the `Breadcrumb` and account actions in the top bar, and the page in `<main>`. `ActivityBar` is for the xDev workspace rail, not for page navigation. `frame="sheet"` draws the page as one raised sheet on a tinted ground (`--sheet`); choose it for the whole app.
- **Drawer below 768px.** The sidebar becomes a drawer: control it with `navOpen` and `onNavOpenChange`, close it when an item is chosen, and let Escape close it.
- **One `PageHeader` per page.** It renders the page's only `h1`; actions sit at the end with the primary one last, and wrap under the title on narrow screens.
- **`FormSection` groups fields.** A heading, an optional description, fields in one column (two above 480px with `columns={2}`) and the Save and Cancel actions at the end. On a settings page use `layout="aside"`: the heading sits in a left column beside the fields once the section is 720px wide. On a page of a few settings use `SettingsLayout` with `layout="plain"` sections: a column of at most 820px and, where a setting changes something people can see, a labelled example beside it.
- **Design for 360px.** No horizontal page scroll (see Responsive). Widths come from `%`, `ch`, `rem` and the space tokens; rows of controls use `flex-wrap`. A `DataTable` scrolls inside its own wrapper and drops its `hideNarrow` columns.
- **Hairlines divide regions.** Cards and rows are separated by 1px `--line`, not by shadows or coloured edges.
- **Page layout.** Sign-in, sign-up and reset pages sit in `AuthShell` (a showcase side next to the form); other public web pages (account portal, legal) sit in `SiteShell`; the desktop app uses `AppShell`. `Container` caps the width (`size` sm 640 to 2xl 1536, default xl) with a 16px gutter. `Stack` spaces children on one axis with a space step (`gap` 1, 2, 3, 4, 6, 8). `Grid` sets columns per breakpoint (`columns={{ base: 1, md: 2, xl: 4 }}`) or fits cells of `minItemWidth`; `responsive="container"` measures the grid's own width, for grids inside a panel or a `Drawer`.
- **Breakpoints.** sm 640, md 768, lg 1024, xl 1280, 2xl 1536 (`--x-bp-*`, `BREAKPOINTS`), the same as Tailwind. Mobile first: a value applies from its breakpoint up. Lay out with CSS; `useBreakpoint()` is for behaviour CSS cannot express and renders "base" on the server.
- **Stacking.** z-index comes from `--x-z-*`: raised 1, sticky 5, dropdown 21, nav 30, modal 40, toast 50, skip 60. Never write a number.

### Layout with Tailwind

An app that already uses Tailwind v4 imports the generated theme, so utilities speak the xdev tokens:

```css
@import "tailwindcss";
@import "@xdev-asia/ui/styles.css";
@import "@xdev-asia/ui/tailwind.css";
```

- Colours: `bg-panel`, `text-ink`, `text-muted`, `border-line`, `bg-accent text-on-accent`, `bg-danger-soft`. They follow the theme because they point at `--x-color-*`.
- Radii `rounded-sm|md|lg`, fonts `font-sans|mono`, breakpoints `sm:` to `2xl:` match the tokens. Tailwind's spacing step is 4px, the same as `--x-space-1`, so `p-4` is 16px.
- Shadows and z-index have no utility names: use `shadow-(--shadow-menu)` and `z-(--x-z-modal)`.
- Use the components for anything they cover; utilities are for page glue (spacing, a flex row, a one-off grid).

## Responsive

A page built from the library has no horizontal page scroll from 320px up, and looks the same at 1440px as before these rules. `src/styles/responsive.css` (imported last by `styles.css`) adds the phone and tablet behaviour; the desktop rules stay in each component's file.

**What the library does**

| width | behaviour |
|---|---|
| every width | Toolbar, BulkBar, PageHeader, Card head, SettingRow, SaveBar, Composer, EmptyState, Dialog and Drawer footers wrap. Buttons keep their label on one line. `.ws-mono` text breaks anywhere. Menus and popovers stay inside the window. While a `Drawer` is open, toasts sit above its footer, or at the top for a `side="bottom"` sheet. TabStrip, StatusBar and the `.ws-header` row scroll sideways inside themselves. |
| every width | `DataTable` scrolls inside `.x-table-wrap`; the select column and `sticky` columns stay pinned. `stack` turns rows into label/value cards below a 480px container. |
| below 768px (`--x-bp-md`) | The AppShell sidebar is a drawer. `Tabs` and `Segmented` scroll sideways inside themselves and fade the edge that hides more. A long `ShellTitle` wraps to two lines and `Card` subtitles wrap. |
| below 640px (`--x-bp-sm`) | Modal `Dialog` and `FormDialog` open as a bottom sheet with stacked actions, primary on top. `Drawer` takes the full width. Toasts span the width, and move to the top of the screen while such a sheet is open. An empty top-bar `SearchInput` collapses to an icon. |
| `pointer: coarse` | Buttons, icon buttons, tabs, segments, menu items, switches and inputs get a 44px hit area; inputs use 16px text so iOS does not zoom. |

**What the app must still do**

- No fixed widths over 320px: use `max-width`, `min(30rem, 100%)`, `%`, `ch` or a `Grid` with per-breakpoint `columns` / `minItemWidth`. The audit warns on `fixed-width` and `nowrap`.
- Give page actions to `PageHeader actions`, not a hand-made flex row; keep at most three icon actions in the AppShell top bar on a phone.
- Put the row-actions column of a `DataTable` on `sticky="end"`, or pass `stack` for tables people read on a phone.
- Check every screen at 375, 768 and 1440px (and 320px for overflow), dark and light, and take a screenshot at 375 too.

Media queries cannot read `var()`, so the CSS writes 639.98px and 767.98px; `test/responsive-css.test.ts` checks them against the breakpoint tokens.

## Data and forms

- **Lists.** A `DataTable` has a `caption`, sortable columns, optional row selection and a `labels` object for each language. Pair it with `SearchInput`, `FilterChip` (with counts) and `Pagination`; reset to page 1 when a filter changes. Put filtering, sorting and paging in pure functions (`sortTableRows`, `paginateRows`) and test them. A facet with many values (status, role, tag) is a `FacetFilter`; actions on the selected rows go in a `BulkBar` that appears while rows are selected. `reorderable` adds drag handles for lists with a manual order; it is off while a sort is active. Rows that are not one record per line (a `colSpan` detail row, row headers, a totals row) use the `Table` parts on the same frame.
- **Summaries.** `StatTile` shows one number with an optional delta; the caller decides whether up is good (`deltaTone`). Use `Meter` for a share of a limit and `DescriptionList` for the facts of one record.
- **Forms.** Validate in a pure function and show the message through `Field` `error`, which replaces the hint. Save stays disabled until the form changes and is `busy` while it saves; Cancel is secondary and comes first. A `Switch` applies at once and does not belong in a form with Save.
- **Destructive actions.** A `ConfirmDialog` (or a modal `Dialog` with `alert`) names the thing removed and has the primary confirm button last; it stays open with the error when the action fails, and `requireText` asks the user to type the name before a bulk or workspace delete.
- **Three states per page.** Loading (`Spinner`, or `loading` on `DataTable` and `StatTile`), error (`Banner` with a secondary "Try again") and empty (`EmptyState` naming the search text when filters match nothing). Confirm saves with a `Toast`. When the whole page cannot be shown (401, 403, 404, 429, 500, 503, 504, offline), use `StatusPage`.
- **State words.** A record's state (active, draft, failed, pending, internal) is a `Badge` with `tone` (`ok`, `neutral`, `danger`, `warn`, `accent`); map the word to the tone in the app. A live state (running, online) is a `StatusDot` with a visible `label`. The word is always there; the colour only repeats it.
- **Permissions.** Hide an action the role can never use; disable one the role may see but not use now, and say why. The server checks again.

## Agent skills

The package ships seven skills in `skills/`, in the open Agent Skills format (a `SKILL.md` with `name`, `description` and `license`, plus `references/` and `templates/`):

| skill | use it to |
|---|---|
| `xdev-ui-build-app` | start an app: shell, theme, i18n, routing, states; template `templates/app` |
| `xdev-ui-admin` | design and build console screens: UX principles, layout (Container, Stack, Grid, Tailwind theme), dashboard, lists, forms, rich content, states, navigation, roles, settings, audit log, review checklist; template `templates/admin` |
| `xdev-ui-design` | decide the look of a screen: rules by priority with IDs, tokens by role (dark and light), logo v12, screen recipes, porting another product's UI, anti-patterns, pre-delivery checklist |
| `xdev-ui-review` | audit a UI with `scripts/audit.mjs` (tokens, stripes, primary buttons, en and vi parity, focus, names, target size, motion, viewport height, z-index, paste, contrast) and a manual checklist |
| `xdev-ui-ux-standards` | design and review against WCAG 2.2 AA, the APG patterns, the macOS, Windows and GNOME guidelines and the ten usability heuristics |
| `xdev-ui-motion` | add or review motion: what the library already animates, the motion budget, and rendering performance (layout thrash, `will-change`, scroll, paint, blur) |
| `xdev-ui-improve` | audit one existing screen against the rules that govern it, keep at most three proven findings and write handoff plans in `design-plans/`; read-only on product code |

Install them with `npx xdev-ui-skills install` (`--codex`, `--cursor`, `--user`, `--dir <path>`, `--skill <name>`, `--force`, `--dry-run`), scaffold an app with `npx xdev-ui-skills create app|admin <dir>`, or add the Claude Code plugin: `/plugin marketplace add xdev-asia/xdev-ui`, then `/plugin install xdev-ui@xdev-asia`. Agents without a file install read a skill through the MCP tool `xdevui_get_skill`, or use the prompts `xdevui_build_app` and `xdevui_build_admin`.

## Standards

The library targets WCAG 2.2 level AA on macOS, Windows and Linux. The `xdev-ui-ux-standards` skill holds each rule with the page it came from.

- **Keyboard.** Every component follows its WAI-ARIA Authoring Practices pattern; a composite widget is one Tab stop and arrow keys move inside it. Known gaps: `Menu`, `TabStrip`, `Toolbar` and `ZoomBar`.
- **Focus.** The ring is `--x-color-focus`, at least 3:1 on every ground. Never remove the outline without a `:focus-visible` replacement.
- **Contrast.** Body text 4.5:1 (`text-1` to `text-3`), UI parts 3:1 (`--line-strong`, `--x-color-line-strong`, the focus ring). The only pairs below that are the decorative hairlines `--line` and `--x-color-line`; `prefers-contrast: more` swaps them, `--text-2` and `--text-3` for stronger values. `audit.mjs --contrast` lists every pair.
- **Targets.** Pointer targets are 24 by 24 CSS px, or have 24px of clear space. Controls drawn smaller (`Switch`, the `CodeBlock` copy button, `DataTable` sort buttons) get an invisible 24px hit area.
- **Preferences.** Motion stops under `prefers-reduced-motion: reduce`; focus and state stay visible under `forced-colors: active`.
- **Platforms.** One behaviour on every platform: Cancel before the primary button, sentence case, Cmd or Ctrl plus comma for settings, F6 to the next pane, native window controls.

## Components

| group | components |
|---|---|
| Actions | Button, IconButton, CopyButton, DownloadButton, ActionTile, ZoomBar, AudioPreview |
| Inputs | Segmented, ColorField, SwatchGroup, CodeInput, ThemeSwitch, Select, FontField, Field, Label, Switch, Checkbox, RadioGroup, Textarea, SearchInput, SearchPicker, FilterChip, ToggleButton, FileDrop, Combobox, DatePicker, DateRangePicker, TimeField, NumberField |
| Display | Kbd, PairingCode, ThemePreview, Avatar, Emblem, Identity, List, Prose, Badge, Tag, AgentChip, DiffStat, Comment, ReactionBar, ListRow, ResourceCard, ModelChip, Card, EmptyState, StatusPage, SettingRow, CodeBlock, Heatmap, TimeSeriesChart, BarChart, DonutChart, CommitGraph, PanZoom, FlowMap, ServiceGraph, NodeEditor, RouteDiagram, EndpointPanel, WorktreeRow, UsageMeterRow, ReviewComment, AgentRow |
| Status | StatusDot, ServiceStatus, Meter, Banner, Toast, Spinner, FieldMessage, StepDots, Toaster, Skeleton, RunTimeline, TraceWaterfall |
| Navigation | TabStrip, ActivityBar, StatusBar, Tabs, NavList, Breadcrumb, TreeView, Disclosure, SplitHandle, Toolbar, ActionBar, BottomNav, AccountMenu |
| Overlays | Menu, Dialog, ConfirmDialog, CommandPalette, PaletteTrigger, Popover, Tooltip, Coachmark, MenuButton, FormDialog, Drawer, AttentionInbox |
| Brand | BrandMark, Icon, FileIcon |
| Layout | AppShell, ShellTitle, SiteShell, AuthShell, PageHeader, FormSection, ThemeEditor, Board, BoardColumn, BoardCard, SaveBar, Container, Stack, Grid, SessionBar, ApprovalBar, Composer, LaunchCard, SettingsShell, SettingsLayout |
| Data | RecordHeader, DescriptionList, StatTile, DataTable, ColumnMenu, Table, Pagination, FacetFilter, BulkBar, SortableList, ResourceSchedule |
| Image (`@xdev-asia/ui/image`, peer `react-easy-crop`) | ImageCropper, ImageField |

Each component folder has its rules in `README.md`; props are the exported `*Props` types.

### Subpaths

| entry | content | peers |
|---|---|---|
| `@xdev-asia/ui/editor` | RichTextEditor (Markdown by default, or HTML) | `@tiptap/*` (core, react, pm, starter-kit, extension-image, extension-link, extensions, markdown) |
| `@xdev-asia/ui/image` | ImageCropper, ImageField, crop helpers (`cropToBlob`, `resizeToBlob`, `sameAspect`) | `react-easy-crop` |

Subpath components keep their rules in `src/<entry>/<Name>/README.md`; their CSS ships in `styles.css`. The core entry never loads a peer.
