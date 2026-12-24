/** Reading and writing numbers the way people type them. Pure; used by `NumberField` and by app code (imports, server checks). */

/** Why the typed text is not a usable number. `choose`: it has two readings, see `choices`. */
export type NumberProblem = "invalid" | "whole" | "decimals" | "digits" | "range" | "choose";

export interface NumberTextOptions {
  /** Most digits after the decimal sign. Default 0: whole numbers only. */
  decimals?: number;
  /** Smallest possible value. */
  min?: number;
  /** Largest possible value. */
  max?: number;
  /** BCP 47 locale: decides the decimal sign and the grouping sign. Default "en". */
  locale?: string;
}

export interface NumberReading {
  /** The number, or null when the text is empty or has a problem. */
  value: number | null;
  problem: NumberProblem | null;
  /** With `choose`: the two numbers the text can mean. */
  choices?: [number, number];
}

/** More significant digits than this do not survive in a JavaScript number. */
const MAX_DIGITS = 15;

/** Decimal sign of a locale ("," in vi, "." in en). */
export function decimalSign(locale = "en"): string {
  return new Intl.NumberFormat(locale, { numberingSystem: "latn" }).formatToParts(1.5).find((p) => p.type === "decimal")?.value ?? ".";
}

/** The number with the locale's grouping ("1.250.000" in vi). Never rounds. */
export function formatNumber(value: number, locale = "en"): string {
  return new Intl.NumberFormat(locale, { numberingSystem: "latn", useGrouping: true, maximumFractionDigits: 20 }).format(value);
}

/** The number without grouping, with the locale's decimal sign: the text while it is edited. */
export function plainNumber(value: number, locale = "en"): string {
  return new Intl.NumberFormat("en", { useGrouping: false, maximumFractionDigits: 20 }).format(value).replace(".", decimalSign(locale));
}

/** A value from elsewhere against the same limits as typed text. */
export function checkNumber(value: number, { decimals = 0, min, max }: NumberTextOptions = {}): NumberProblem | null {
  if (!Number.isFinite(value)) return "invalid";
  const [whole = "", part = ""] = plainNumber(Math.abs(value)).split(".");
  if (part.length > decimals) return decimals === 0 ? "whole" : "decimals";
  if ((whole + part).replace(/^0+/, "").length > MAX_DIGITS) return "digits";
  if ((min != null && value < min) || (max != null && value > max)) return "range";
  return null;
}

/**
 * Reads typed or pasted text without guessing. Signs that split the digits into threes are grouping; one sign otherwise is
 * the decimal sign, whichever of "." and "," it is. "37,5" in a whole-number field is a problem, not 375. "1.250" where
 * "." groups and decimals are allowed can be 1.25 or 1250: `problem` is "choose" and `choices` holds both.
 */
export function readNumber(text: string, options: NumberTextOptions = {}): NumberReading {
  const { decimals = 0, locale = "en" } = options;
  const t = text.trim().replace(/[\s'’]/g, "").replace(/^\u2212/, "-");
  const bad = (problem: NumberProblem): NumberReading => ({ value: null, problem });
  const read = (whole: string, part = ""): NumberReading => {
    const digits = (whole + part).replace(/\D/g, "").replace(/^0+/, "");
    if (digits.length > MAX_DIGITS) return bad("digits");
    const value = Number(whole.replace(/[.,]/g, "") + (part && `.${part}`)) || 0; // || 0: "-0" is 0
    const problem = checkNumber(value, options);
    return problem ? bad(problem) : { value, problem: null };
  };
  if (t === "") return { value: null, problem: null };
  if (/^-?\d+$/.test(t)) return read(t);

  const point = decimalSign(locale);
  const threes = (s: string, sign: "." | ","): boolean => (sign === "." ? /^-?[1-9]\d{0,2}(\.\d{3})+$/ : /^-?[1-9]\d{0,2}(,\d{3})+$/).test(s);
  if (t.includes(".") && t.includes(",")) {
    // Both signs: only in the locale's order, so 1.250,5 is never read as 1,250.5.
    const [whole = "", part = "", more] = t.split(point);
    if (more !== undefined || !/^\d+$/.test(part) || !threes(whole, point === "," ? "." : ",")) return bad("invalid");
    return read(whole, part);
  }
  const grouped = threes(t, ".") || threes(t, ",");
  const single = /^(-?\d+)[.,](\d+)$/.exec(t);
  if (decimals === 0) return grouped ? read(t) : bad(single ? "whole" : "invalid");
  if (single) {
    const [, whole = "", part = ""] = single;
    if (grouped && !t.includes(point)) return { value: null, problem: "choose", choices: [Number(`${whole}.${part}`), Number(whole + part)] };
    return read(whole, part);
  }
  return grouped ? read(t) : bad("invalid");
}
