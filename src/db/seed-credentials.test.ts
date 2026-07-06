import { describe, it, expect } from "vitest";
import { resolveSeedCredentials } from "./seed-credentials";

describe("resolveSeedCredentials", () => {
  it("throws when SEED_PRIMARY_EMAIL/SEED_SECOND_EMAIL are missing, in any environment", () => {
    expect(() =>
      resolveSeedCredentials({ NODE_ENV: "development" }),
    ).toThrow(/SEED_PRIMARY_EMAIL/);
  });

  it("fails closed outside local development when a password is missing", () => {
    expect(() =>
      resolveSeedCredentials({
        NODE_ENV: "production",
        SEED_PRIMARY_EMAIL: "alex@example.com",
        SEED_SECOND_EMAIL: "wife@example.com",
      }),
    ).toThrow(/Refusing to seed with a default password/);
  });

  it("generates a local-only random password when unset in development", () => {
    const result = resolveSeedCredentials({
      NODE_ENV: "development",
      SEED_PRIMARY_EMAIL: "alex@example.com",
      SEED_SECOND_EMAIL: "wife@example.com",
    });
    expect(result.primary.password.length).toBeGreaterThan(0);
    expect(result.second.password.length).toBeGreaterThan(0);
    expect(result.generatedPassword).toEqual({ primary: true, second: true });
  });

  it("uses the provided credentials as-is when all env vars are set", () => {
    const result = resolveSeedCredentials({
      NODE_ENV: "production",
      SEED_PRIMARY_EMAIL: "alex@example.com",
      SEED_PRIMARY_PASSWORD: "s3cret-primary",
      SEED_SECOND_EMAIL: "wife@example.com",
      SEED_SECOND_PASSWORD: "s3cret-second",
    });
    expect(result).toEqual({
      primary: { email: "alex@example.com", password: "s3cret-primary" },
      second: { email: "wife@example.com", password: "s3cret-second" },
      generatedPassword: { primary: false, second: false },
    });
  });
});
