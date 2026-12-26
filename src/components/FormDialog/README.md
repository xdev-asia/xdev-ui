# FormDialog

Modal dialog that holds a short form (create or rename one thing), with Cancel, a submit button that shows saving, and a place for the server's error.

## Anatomy
`div.dialog-backdrop[data-modal]` > `form.dialog.x-form-dialog[role=dialog]` > `h2.dialog-title` + `p.x-form-dialog-desc` + `div.dialog-body` (fields) + `p.x-form-dialog-error[role=alert]` + `div.dialog-actions` (Cancel, submit).

## Rules
- For up to about five fields. More fields, or fields the user compares with the page, go in a `Drawer` or a page of their own.
- Title names the action and the object ("New user", "Rename banner"); `submitLabel` repeats the verb ("Create user").
- It is a real `<form>`: Enter in a field submits. `onSubmit` gets the event with navigation already prevented.
- Form owned elsewhere (a form library): render your `<form id="...">` in `children` and pass `formId`. FormDialog then renders `div.dialog` instead of a form, the submit button gets `form={formId}`, and `onSubmit` is not used: handle submit and `busy` on your form.
- Field rows are grid children with `min-width: 0`, so long values and wide inputs shrink instead of overflowing the dialog.
- Validate on submit and show each field's message on its `Field` (`error`); put only errors that belong to no field (a conflict, a network failure) in `error`.
- While `busy` both buttons are off, the submit button says `labels.saving` and keeps the focus, and Esc, Cancel and the backdrop do nothing.
- Close it (unmount) only after the save succeeded, then confirm with a `Toast`.
- Mount it to open it; focus, Tab trap and `inert` work as in `Dialog`: focus starts on the first field, or on the one with `autoFocus`, and returns to the button that opened the dialog.
- With `modal` it renders into `document.body` once mounted, like `Dialog` and `Drawer`, so a scrolling `AppShell` main or a transformed parent never clips it; `portal={false}` keeps it in place. The server render and `modal={false}` previews are always inline.

## Responsive
- Below 640px it opens as a full-width bottom sheet like `Dialog`; the form scrolls inside it and the actions stack, primary on top, and Tab follows that order.
