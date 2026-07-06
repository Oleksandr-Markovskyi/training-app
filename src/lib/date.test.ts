import { describe, it, expect, afterEach, vi } from "vitest";
import { localDateString } from "./date";

describe("localDateString", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("formats the current local date as YYYY-MM-DD with zero-padding", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 2, 5, 10, 0, 0)); // March 5, 2026, local time
    expect(localDateString()).toBe("2026-03-05");
  });
});
