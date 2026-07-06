import { describe, it, expect } from "vitest";
import { hashPassword, verifyPassword } from "./password";

describe("credential verification", () => {
  it("accepts the correct password against its stored hash", async () => {
    const hash = await hashPassword("correct-horse-battery-staple");
    await expect(
      verifyPassword("correct-horse-battery-staple", hash),
    ).resolves.toBe(true);
  });

  it("rejects an incorrect password against a fixture hash", async () => {
    const hash = await hashPassword("correct-horse-battery-staple");
    await expect(verifyPassword("wrong-password", hash)).resolves.toBe(false);
  });
});
