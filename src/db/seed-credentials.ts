export interface SeedCredentials {
  primary: { email: string; password: string };
  second: { email: string; password: string };
  generatedPassword: { primary: boolean; second: boolean };
}

/**
 * Resolves the two seed users' credentials from environment variables.
 *
 * Fails closed: outside local development, a missing SEED_*_PASSWORD throws
 * rather than falling back to a hardcoded/documented default - a default
 * seeded password shipping to production would be a real credential leak
 * for a personal health-data app (see Task 4 Risks in the plan).
 */
export function resolveSeedCredentials(
  env: Partial<Record<string, string | undefined>>,
): SeedCredentials {
  const isLocalDev = env.NODE_ENV === "development";

  const primaryEmail = env.SEED_PRIMARY_EMAIL;
  const secondEmail = env.SEED_SECOND_EMAIL;
  if (!primaryEmail || !secondEmail) {
    throw new Error(
      "SEED_PRIMARY_EMAIL and SEED_SECOND_EMAIL must both be set to run db:seed.",
    );
  }

  const primaryPassword = env.SEED_PRIMARY_PASSWORD;
  const secondPassword = env.SEED_SECOND_PASSWORD;
  const missingPassword = !primaryPassword || !secondPassword;

  if (missingPassword && !isLocalDev) {
    throw new Error(
      "SEED_PRIMARY_PASSWORD and SEED_SECOND_PASSWORD must be set outside local " +
        "development (NODE_ENV=development). Refusing to seed with a default password.",
    );
  }

  return {
    primary: {
      email: primaryEmail,
      password: primaryPassword ?? generateLocalDevPassword(),
    },
    second: {
      email: secondEmail,
      password: secondPassword ?? generateLocalDevPassword(),
    },
    generatedPassword: {
      primary: !primaryPassword,
      second: !secondPassword,
    },
  };
}

function generateLocalDevPassword(): string {
  return crypto.randomUUID();
}
