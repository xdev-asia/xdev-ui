# CopyButton

Button that copies a value to the clipboard and reads "Copied" for two seconds, for a secret, a link or a generated text that is not shown as a `CodeBlock`.

## Anatomy
A `Button` with the class `.x-copy-button` and `data-copy="idle" | "copied"`: a `copy` icon (`check` after a copy) and a `span[aria-live=polite]` with the label.

## Rules
- For text shown as a command or config block, use `CodeBlock`, which has its own copy button. Use `CopyButton` beside a value shown some other way: a one-time secret, recovery codes, a share link, an answer.
- `value` is exactly what is copied; it may differ from what the page shows (a masked token on screen, the real one in the clipboard).
- After a successful copy the icon becomes a check in `--x-color-ok` and the label reads `labels.copied` for 2s; the change is announced politely, so no toast is needed. A refused copy leaves it idle. `onCopy` runs only after a successful copy.
- It is hidden until the page knows `navigator.clipboard.writeText` exists (after mount, in a secure context), as in `CodeBlock`: a button that cannot copy is worse than none. Keep the value selectable on the page for that case.
- `variant` defaults to `secondary`; use `ghost` in a dense row and `size="sm"` in tables, card heads and code heads. It is never the primary button of a surface.
- `labels` (`CopyButtonLabels`: `copy`, `copied`) overrides the English defaults; pass translated strings, or name the object ("Copy link", "Link copied").
- `CodeBlock` and `CopyButton` share one copy implementation (`src/internal/clipboard.ts`), so the timing and the failure handling are the same.
