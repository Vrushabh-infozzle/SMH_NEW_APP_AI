/**
 * F1.9 — Keep OLD WordPress passwords on migration (Cách A: import `wp_users.user_pass`).
 *
 * WordPress hashes: phpass (`$P$…` / `$H$…`) on older sites, bcrypt (`$2…` / `$wp$…`) on WP 6.8+.
 * Plan: import the hash into Account.password, then on first login verify with the matching
 * algorithm; on success Better Auth re-hashes to its default (scrypt) — lazy migration.
 *
 * Wire `verifyLegacyAware` into better-auth `emailAndPassword.password.verify` when running
 * the migration (apps/api/src/lib/auth.ts). Kept as a stub in Phase 0 so default auth works.
 */

export function isLegacyHash(hash: string): boolean {
  return (
    hash.startsWith('$P$') ||
    hash.startsWith('$H$') ||
    hash.startsWith('$2') ||
    hash.startsWith('$wp$')
  );
}

// TODO(F1.9): implement verification.
//   phpass  → npm `phpass` / `wordpress-hash-node`
//   bcrypt  → npm `bcryptjs`
// export async function verifyLegacyAware({ password, hash }: { password: string; hash: string }) {
//   if (hash.startsWith('$P$') || hash.startsWith('$H$')) return phpass.CheckPassword(password, hash);
//   if (hash.startsWith('$2')) return bcrypt.compare(password, hash);
//   return defaultScryptVerify({ password, hash });
// }
