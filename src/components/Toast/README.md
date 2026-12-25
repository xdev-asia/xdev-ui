# Toast

Short-lived confirmation stacked at the bottom-right in `.ws-toasts`.

## Rules
- One sentence, past tense, saying what happened ("Session archived.").
- At most one action, usually Undo.
- Standalone it has `role="status"`, so screen readers announce it without moving focus. Inside `AppShell` `toasts` or the `Toaster` it has no role: those mount live regions before any toast arrives (WCAG 4.1.3), polite for most tones and assertive for `danger`, so each toast is announced once.
- Never put errors that need a decision in a toast: use a `Dialog` or `Banner`.
- Toasts stay off the buttons of an open modal: above the footer of a `Drawer`, and at the top of the screen over a bottom sheet (`Drawer side="bottom"`, and every modal `Dialog` or `FormDialog` below 640px). Until the modal closes they are inert, like the rest of the page behind it.
- `labels` (`ToastLabels`: `dismiss`) overrides the English default.
- `tone` (`ok` | `warn` | `danger` | `info`) adds an icon and `data-tone`; `danger` uses `role="alert"` standalone and the assertive region inside a shell or `Toaster`. `description` adds a quieter second line.

## Toaster and toast()

Mount `<Toaster />` once near the root, then call `toast()` from anywhere.

```tsx
const id = toast("Settings saved.", { tone: "ok" });
toast("Push failed.", { tone: "danger", description: "The remote rejected it.", action: { label: "Retry", onClick: retry } });
toast.dismiss(id); // or toast.dismiss() for all
```

- Options: `tone`, `description`, `action` (`{label, onClick}`; choosing it also dismisses), `duration` (ms; default 5000, danger 8000; `Infinity` or `0` keeps it until dismissed), `id` (reusing an id replaces that toast in place).
- `Toaster` props: `position` (`bottom-end` default, `bottom-start`, `bottom-center`, `top-end`, `top-start`, `top-center`), `max` (on screen at once, default 3; the rest wait), `labels` (`ToasterLabels`: `region`, `dismiss`).
- Timers pause while the pointer or keyboard focus is inside the region. The entry animation is off under `prefers-reduced-motion`.
- The store is a module singleton read with `useSyncExternalStore`; the server snapshot is empty, so SSR renders an empty region.
- Mount one `Toaster`, at the root and not inside `AppShell` `toasts`: each one holds its own live regions, and nested live regions announce twice. The empty regions let clicks through to the page.
