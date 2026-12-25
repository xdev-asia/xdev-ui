/** Column widths in px by column key. Empty: the browser sizes the columns by their content. */
export type TableWidths = Readonly<Record<string, number>>;

export const COLUMN_MIN = 64;
export const COLUMN_MAX = 960;
/** The width of a column that was hidden while the others were measured. */
export const COLUMN_DEFAULT = 144;
/** The select and drag-handle columns while widths are fixed. */
export const LEAD_WIDTH = 40;

/** A width inside the limits, in whole px. */
export function clampWidth(px: number): number {
  return Math.round(Math.min(COLUMN_MAX, Math.max(COLUMN_MIN, px)));
}

/**
 * The next widths after one column changes. `measured` holds what is on screen now: the first change fixes every
 * column at its present width, so only the dragged one moves.
 */
export function resizeColumn(widths: TableWidths, measured: TableWidths, key: string, px: number): Record<string, number> {
  const base: Record<string, number> = {};
  for (const [k, w] of Object.entries({ ...measured, ...widths })) base[k] = clampWidth(w);
  return { ...base, [key]: clampWidth(px) };
}

/** Width of the table while columns are fixed: the shown columns and `lead` narrow ones (checkbox, drag handle). */
export function tableWidth(widths: TableWidths, keys: readonly string[], lead: number): number {
  return keys.reduce((sum, k) => sum + (widths[k] ?? COLUMN_DEFAULT), lead * LEAD_WIDTH);
}
