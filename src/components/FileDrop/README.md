# FileDrop

Drop zone and file chooser that checks type, size and count before handing files over, and lists the files being uploaded with progress and errors.

## Anatomy
`div.x-filedrop` > `label.x-filedrop-zone[data-over]` (icon, text, limits, `input[type=file].x-sr-only`) + `ul.x-filedrop-errors[role=alert]` + `ul.x-filedrop-list` > `li.x-filedrop-item` > icon, `div.x-filedrop-main` (name, size, status, `progress`, error), remove.

## Rules
- An item's `status` is a short state word after the size ("Waiting", "Done", "Duplicate"); `progress` draws the bar while uploading and `error` says why it failed.
- A long name wraps and is never cut. When it does not fit beside its size and state, they go on the line under it; the remove button stays at the end of the row.
- The zone is a `label` for a real file input, so Tab, Enter and Space open the chooser; `label` names it for screen readers.
- Say the limits: pass `accept` and `maxSize` (bytes) and the hint is built from them, or give `labels.limits`.
- `onFiles` gets only the files that pass `checkFiles`; the rest are listed under the zone with the reason and passed to `onReject`.
- FileDrop does not upload. The caller uploads, then passes `items` with `progress` (0 to 100) and `error`, and removes an item on `onRemove`.
- For one image with crop and preview use `ImageField` from `@xdev-asia/ui/image`.
- `inputProps` reaches the hidden file input (`name`, `id`, `data-*`, `aria-describedby`); FileDrop keeps `type`, `accept`, `multiple`, `disabled` and `onChange`.
- `checkFiles`, `matchesAccept` and `formatBytes` are exported for server-side or form validation.
