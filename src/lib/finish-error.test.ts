import { describe, it, expect } from "vitest";
import { resolveFinishErrorMessage } from "./finish-error";
import { dict } from "./i18n";

describe("resolveFinishErrorMessage", () => {
  const t = dict("en");

  it("maps invalid_payload to the invalid-payload message", () => {
    expect(resolveFinishErrorMessage("invalid_payload", t)).toBe(
      t.error_invalid_payload,
    );
  });

  it("maps any other reason (including undefined) to the save-failed message", () => {
    expect(resolveFinishErrorMessage("save_failed", t)).toBe(t.error_save_failed);
    expect(resolveFinishErrorMessage(undefined, t)).toBe(t.error_save_failed);
  });
});
