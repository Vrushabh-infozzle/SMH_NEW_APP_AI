/** Idempotency wrapper (F0.2). When a client sends an `Idempotency-Key`, the first call runs
 *  `fn` and stores its JSON response; replays of the same key return that stored response without
 *  re-running the side effect (no double coin-award / double charge). Without a key, `fn` just runs.
 *
 *  Note: concurrent first-calls with the same key can both run `fn` (no row lock). For coins the
 *  window is tiny and tolerable; payments will additionally guard at the provider. */

import { prisma } from './prisma';

export async function withIdempotency<T>(
  key: string | undefined,
  scope: string,
  fn: () => Promise<T>,
): Promise<T> {
  if (!key) return fn();

  const existing = await prisma.idempotencyKey.findUnique({ where: { key } });
  if (existing && existing.response != null) {
    return existing.response as T;
  }

  const result = await fn();
  await prisma.idempotencyKey.upsert({
    where: { key },
    create: { key, scope, response: result as object },
    update: { response: result as object },
  });
  return result;
}
