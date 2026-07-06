import { describe, it, expect } from "vitest";
import { humanizeKey, formatValue, parseNumberOrNull } from "./format";

describe("humanizeKey", () => {
  it("splits camelCase into title-cased words", () => {
    expect(humanizeKey("saunaMinutes")).toBe("Sauna minutes");
    expect(humanizeKey("proteinG")).toBe("Protein g");
  });
});

describe("formatValue", () => {
  it("renders true/false as a checkmark or dash", () => {
    expect(formatValue(true)).toBe("✓");
    expect(formatValue(false)).toBe("-");
  });

  it("returns null for null/undefined so callers can filter them out", () => {
    expect(formatValue(null)).toBeNull();
    expect(formatValue(undefined)).toBeNull();
  });

  it("stringifies other values as-is", () => {
    expect(formatValue(2149)).toBe("2149");
  });
});

describe("parseNumberOrNull", () => {
  it("treats an empty string as no value, not zero", () => {
    expect(parseNumberOrNull("")).toBeNull();
  });

  it("parses a numeric string", () => {
    expect(parseNumberOrNull("42.5")).toBe(42.5);
  });
});
