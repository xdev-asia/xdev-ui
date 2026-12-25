/** Wait before a tip on hover, in ms: a pointer on its way elsewhere shows nothing. */
export const TIP_DELAY = 400;
/** For this long after a tip closes, the next one shows at once: the reader is going along a toolbar. */
export const TIP_WARM = 300;

/** When any tip last closed. Shared by every Tooltip on the page. */
let closedAt = -Infinity;

export interface TipTimer {
  enter(): void;
  /** `visible`: the browser draws a focus ring, so the focus came from the keyboard and not from a mouse click. */
  focus(visible: boolean): void;
  /** Pointer down. `off`: on an unavailable control, whose tip says why. */
  press(touch: boolean, off: boolean): void;
  close(): void;
  dispose(): void;
}

/** Decides when one tip shows: after a wait on hover, at once for the keyboard, touch, and right after another tip. */
export function tipTimer(show: (open: boolean) => void): TipTimer {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let open = false;
  let touched = false;
  const cancel = (): void => clearTimeout(timer);
  const set = (next: boolean): void => {
    cancel();
    if (next === open) return;
    open = next;
    if (!next) closedAt = Date.now();
    show(next);
  };
  return {
    enter() {
      cancel();
      if (touched || Date.now() - closedAt < TIP_WARM) set(true);
      else timer = setTimeout(() => set(true), TIP_DELAY);
      touched = false;
    },
    focus(visible) {
      if (visible) set(true);
    },
    press(touch, off) {
      touched = touch;
      if (off) set(true);
      else cancel();
    },
    close: () => set(false),
    dispose: cancel,
  };
}
