/** How long a saved Blob URL lives before it is revoked; the download has started long before then in every browser. */
export const REVOKE_MS = 10_000;

/** `content` as a Blob: a Blob is kept as is (its own type), a string gets `type`. */
export function toBlob(content: string | Blob, type: string): Blob {
  return content instanceof Blob ? content : new Blob([content], { type });
}

/** Saves `blob` as `filename` through a temporary `a[download]`, then revokes the URL so the page does not keep a copy alive. */
export function saveBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.rel = "noopener";
  link.hidden = true;
  document.body.appendChild(link);
  try {
    link.click();
  } finally {
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), REVOKE_MS);
  }
}
