import { compare, hash } from "bcryptjs";

const SALT_ROUNDS = 12;

/** Hash a plaintext password for storage. */
export function hashPassword(plain: string): Promise<string> {
  return hash(plain, SALT_ROUNDS);
}

/** Compare a plaintext password against a stored hash. */
export function verifyPassword(
  plain: string,
  passwordHash: string,
): Promise<boolean> {
  return compare(plain, passwordHash);
}
