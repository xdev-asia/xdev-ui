import { useEffect, useRef, useState } from "react";

/** How long a copy control reads "Copied" after a copy. */
export const COPIED_MS = 2000;

/** Whether `navigator.clipboard.writeText` exists (false on the server and in an insecure context). */
export function canWriteClipboard(): boolean {
  return typeof navigator !== "undefined" && typeof navigator.clipboard?.writeText === "function";
}

/** Writes `text` to the clipboard; resolves false when the browser refuses. */
export async function writeClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export interface CopyState {
  /** The clipboard can be written. False in the server markup and before mount, so the control can stay hidden until then. */
  canCopy: boolean;
  /** True for `COPIED_MS` after a successful copy. */
  copied: boolean;
  /** Copies `text`; resolves true when the clipboard took it. */
  copy: (text: string) => Promise<boolean>;
}

/** The one copy behaviour of the library (CodeBlock, CopyButton): write, then read "Copied" for `COPIED_MS`. */
export function useCopy(): CopyState {
  const [canCopy, setCanCopy] = useState(false);
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    setCanCopy(canWriteClipboard());
    return () => clearTimeout(timer.current);
  }, []);

  const copy = async (text: string): Promise<boolean> => {
    if (!(await writeClipboard(text))) return false;
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), COPIED_MS);
    return true;
  };

  return { canCopy, copied, copy };
}
