# DownloadButton

Button that builds a file when it is clicked (an export, a report, an object read from storage) and saves it, busy while the file is built and saying in words when it failed.

## Anatomy
A `Button` with the class `.x-download-button` and `data-state="idle" | "busy" | "failed"`: a `download` icon (a spinner while busy, `alert` after a failure) and a `span[aria-live=polite]` with the label.

## Rules
- Use it when the file does not exist before the click: `build` calls the API (with the session) and returns the content. For a file that already has a URL, use a `Button` with `href` and `download`.
- `build` returns a string or a `Blob`. A string is saved as a Blob of `type` (default `text/plain;charset=utf-8`; pass `application/json` for JSON). Return a `Blob` for binary content (an image, a PDF, a zip): pushing bytes through a string corrupts them.
- While `build` runs the button is `busy` (spinner, `aria-busy`, clicks ignored), so a double click never starts two exports. The label stays.
- When `build` throws or rejects, nothing is saved, the icon turns to `alert` and the label reads `labels.failed`, announced politely; the next click tries again. `onError` receives the error, to show its reason in a `Toast` or a `Banner`.
- The file is saved through a temporary `a[download]` and its Blob URL is revoked shortly after, so a page left open does not keep copies alive.
- `disabled` turns it off when this row cannot be exported; say why next to it rather than hiding the action.
- Label: the verb and the object ("Download Postman collection"). `variant` defaults to `secondary`; `size="sm"` in tables and card heads.
- `labels` (`DownloadButtonLabels`: `failed`) overrides the English default; pass translated strings from the app.
