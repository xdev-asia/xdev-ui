import { describe, expect, it } from "vitest";
import { checkNumber, decimalSign, formatNumber, plainNumber, readNumber } from "./number-text";

const whole = { locale: "vi" };
const parts = { locale: "vi", decimals: 3 };

describe("readNumber", () => {
  // text, whole-number field, field with decimals; a string is the problem, an array the two choices.
  const cases: [string, number | string | null, number | string | number[] | null][] = [
    ["", null, null],
    ["  ", null, null],
    ["1250000", 1250000, 1250000],
    ["1.250.000", 1250000, 1250000],
    ["1,250,000", 1250000, 1250000],
    ["1 250 000", 1250000, 1250000],
    ["1\u202f250\u00a0000", 1250000, 1250000],
    ["37,5", "whole", 37.5],
    ["37.5", "whole", 37.5],
    ["1.250", 1250, [1.25, 1250]],
    ["-1.250", -1250, [-1.25, -1250]],
    ["1,250", 1250, 1.25],
    ["0.125", "whole", 0.125],
    ["0,125", "whole", 0.125],
    ["1.250,5", "whole", 1250.5],
    ["1.250.000,25", "whole", 1250000.25],
    ["1,250.5", "invalid", "invalid"],
    ["1.25.0", "invalid", "invalid"],
    ["12.50.000", "invalid", "invalid"],
    ["12a", "invalid", "invalid"],
    ["1e5", "invalid", "invalid"],
    ["-", "invalid", "invalid"],
    ["5-", "invalid", "invalid"],
    [",5", "invalid", "invalid"],
    ["\u22125", -5, -5],
    ["-0", 0, 0],
    ["007", 7, 7],
    ["1,2345", "whole", "decimals"],
    ["9999999999999999", "digits", "digits"],
  ];
  it.each(cases)("%j", (text, asWhole, asParts) => {
    const got = (o: typeof whole): unknown => {
      const r = readNumber(text, o);
      if (r.problem !== null) expect(r.value).toBeNull();
      return r.choices ?? r.problem ?? r.value;
    };
    expect(got(whole)).toEqual(asWhole);
    expect(got(parts)).toEqual(asParts);
  });

  it("follows the locale for the grouping sign", () => {
    expect(readNumber("1,250", { decimals: 2 }).choices).toEqual([1.25, 1250]);
    expect(readNumber("1.25", { decimals: 2 }).value).toBe(1.25);
    expect(readNumber("1,250.5", { decimals: 2 }).value).toBe(1250.5);
    expect(readNumber("1.250,5", { decimals: 2 }).problem).toBe("invalid");
  });

  it("checks the limits, both ends included", () => {
    const o = { min: 0, max: 100 };
    expect(["0", "100"].map((t) => readNumber(t, o).problem)).toEqual([null, null]);
    expect(["-1", "101"].map((t) => readNumber(t, o).problem)).toEqual(["range", "range"]);
  });
});

describe("writing", () => {
  it("groups by locale and never rounds", () => {
    expect([decimalSign("vi"), decimalSign("en")]).toEqual([",", "."]);
    expect(formatNumber(1250000.125, "vi")).toBe("1.250.000,125");
    expect(formatNumber(1250000.125, "en")).toBe("1,250,000.125");
    expect(plainNumber(1250000.125, "vi")).toBe("1250000,125");
    expect(plainNumber(0.0000001)).toBe("0.0000001");
  });
  it("reads back what it writes", () => {
    for (const locale of ["vi", "en", "de", "fr"]) {
      for (const n of [0, -5, 0.125, 37.5, 1250.5, 1250000]) {
        expect(readNumber(plainNumber(n, locale), { locale, decimals: 3 }).value, `${n} ${locale}`).toBe(n);
      }
    }
  });
  it("checks a number from elsewhere", () => {
    expect(checkNumber(37.5)).toBe("whole");
    expect(checkNumber(37.55, { decimals: 1 })).toBe("decimals");
    expect(checkNumber(Number.NaN)).toBe("invalid");
    expect(checkNumber(5, { min: 6 })).toBe("range");
    expect(checkNumber(6, { min: 6 })).toBeNull();
  });
});
