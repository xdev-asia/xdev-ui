import type { MenuEntry } from "../Menu/Menu";
import type { ActionBarCommand } from "./ActionBar";

/**
 * Pure: how many of `widths` (in order) fit in `avail` px with `gap` between them. When not all fit, room is kept for
 * the "More" button, `more` px wide.
 */
export function fitCount(widths: readonly number[], avail: number, more: number, gap: number): number {
  const all = widths.reduce((sum, w) => sum + w, 0) + gap * Math.max(widths.length - 1, 0);
  if (all <= avail) return widths.length;
  let used = more;
  let n = 0;
  for (const w of widths) {
    used += w + gap;
    if (used > avail) break;
    n += 1;
  }
  return n;
}

/** Pure: the "More" menu for the commands that do not fit. A command with `items` becomes a group. */
export function overflowEntries(commands: readonly ActionBarCommand[]): MenuEntry[] {
  return commands.flatMap((c): MenuEntry[] => {
    const disabled = c.disabled || c.busy;
    const own: MenuEntry = {
      label: disabled && c.disabledReason ? `${c.label} (${c.disabledReason})` : c.label,
      chord: c.chord,
      disabled,
      checked: c.pressed,
      onSelect: c.onSelect,
    };
    if (!c.items) return [own];
    const items = c.items.map((i): MenuEntry => (disabled && (i.type === undefined || i.type === "item") ? { ...i, disabled: true } : i));
    return [{ type: "group", label: c.label }, ...(c.onSelect ? [own] : []), ...items];
  });
}
