# ConfirmDialog

Modal question before an action that cannot be undone: it runs the action, shows a spinner while it works, and stays open with the error when the action fails.

## Anatomy
A `Dialog` with `alert` (`role="alertdialog"`) > `div.x-confirm-body` > `div.x-confirm-message` (a `warn` icon `.x-confirm-warn` for `tone="danger"`, then `.x-confirm-text`), an optional `Field` for type-to-confirm, and `p.x-confirm-error[role=alert]`; the action row is a secondary Cancel and the confirm `Button`, last.

## Rules
- Use it instead of `window.confirm` for deletes, revokes, sign-outs of other devices and anything else that cannot be undone. For a choice that needs a form, use `FormDialog`.
- Title is the question and names the object ("Delete knowledge base Ward 4?"); `message` says the consequence in one or two sentences; `confirmLabel` repeats the verb ("Delete knowledge base").
- `onConfirm` may return a promise. While it is pending the dialog is `busy`: the confirm button shows a spinner and both buttons and Esc do nothing. If it rejects, the error's `message` (or `labels.error` when it has none) shows in `p.x-confirm-error` with `role="alert"`, and the dialog stays open so the user can retry or cancel. The caller closes the dialog (`open={false}`, or unmounts it) once the action succeeded.
- `tone="danger"` (the default) gives the confirm button the `danger` variant, a `warn` icon before the message and a `trash` icon on the button; `tone="default"` is a primary button with a `check` icon, for confirms that destroy nothing (duplicate, restore a version).
- `confirmIcon` replaces the tone's icon: pass it whenever a danger action deletes nothing (`lock`, `sign-out`, `stop`), since a trash can says something is removed. `confirmIcon={null}` shows no icon.
- `requireText` adds a box the user must fill with exactly that text (no trimming, case-sensitive) before the confirm button turns on: use it for deleting many things or a whole workspace. `requireLabel` names the box (default `labels.typeToConfirm(text)`); the box turns off autocorrect and autocapitalise so a phone keyboard cannot change what was typed. Cancel clears the typed text, so a reopened dialog asks again.
- It is always an `alertdialog`, modal, rendered into `document.body`, with focus trapped inside. Focus starts on the type-to-confirm box when there is one, otherwise on Cancel, also when `message` holds a link. `modal={false}` renders the markup in place, for previews.
- `open={false}` renders nothing and resets the typed text and the error; mounting it with `open` left out also opens it.
- `labels` (`ConfirmDialogLabels`: `cancel`, `error`, `typeToConfirm(text)`) overrides the English defaults; pass translated strings from the app. `confirmErrorText(caught, fallback)` is the exported pure helper that picks the message.

## Responsive
- Below 640px it opens as a bottom sheet like `Dialog`; the actions stack, confirm on top, and Tab follows that order. The focus still starts on the type-to-confirm box or on Cancel.
