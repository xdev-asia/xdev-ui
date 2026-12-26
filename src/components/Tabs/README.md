# Tabs

Row of tabs that switches between views of one surface, such as the panels of a worktree.

## Anatomy
`div.kit-tabs[role=tablist][data-variant]` > `button.kit-tab[role=tab][aria-selected]` (label, optional `.kit-tab-badge`).

## Rules
- For views of the same object. Terminal sessions use `TabStrip`; app sections use `NavList` or `ActivityBar`.
- Roving tabindex: only the selected tab is in the Tab order. ArrowLeft/ArrowRight move and select, Home/End jump to the ends, disabled tabs are skipped.
- `variant="underline"` (2px accent underline) for panels and pages; `"pill"` (tint and 1px border) for a compact switch inside a `Card`.
- `size="sm"` is the compact row for panel tabs next to a terminal (Changes, Checks, Notes). It works with both variants; keep `md` for pages.
- Badges are counts; `badgeTone="danger"` only for failures. Keep labels to one or two words.
- With `idPrefix`, render each panel as `role="tabpanel"` with id `<idPrefix>-panel-<id>` and `aria-labelledby` set to `<idPrefix>-tab-<id>`.

## Responsive
- Below 768px the tab row scrolls sideways inside itself instead of widening the page; the selected underline stays visible.
- The selected tab is scrolled into view when the row mounts, when the selection moves (keyboard, click or `value`) and when the row changes width. Only the row scrolls, never the page, and someone who scrolled it by hand is left there.
- While it scrolls, the edge that hides more tabs fades (`data-scroll-fade="start" | "end" | "both"`, kept current on scroll and resize; right-to-left aware). The fade is decorative: no motion, and none in forced colors.
