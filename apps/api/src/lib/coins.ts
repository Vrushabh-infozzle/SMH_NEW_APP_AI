/** Magic Coins (MGC) — server-authoritative, append-only ledger (F6.1).
 *  Balance is always derived from SUM(amount); rows are never mutated. Other flows
 *  (lesson/meditation/challenge completion) earn coins by calling `award()`; redemptions
 *  call `spend()`. Both are the ONLY way coins move — the client never asserts a balance. */

import { prisma } from './prisma';

export const COIN_CURRENCY = 'MGC' as const;
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

export class InsufficientCoinsError extends Error {
  constructor(
    public balance: number,
    public needed: number,
  ) {
    super('Insufficient coins');
    this.name = 'InsufficientCoinsError';
  }
}

export type LedgerInput = {
  amount: number; // magnitude; sign is applied by award/spend
  title: string;
  detail?: string;
  icon?: string;
  source?: string; // lesson | meditation | challenge | streak | redeem | welcome | manual
  sourceId?: string;
};

/** Total balance = SUM(amount) over the user's ledger. */
export async function getBalance(userId: string): Promise<number> {
  const agg = await prisma.coinLedger.aggregate({ where: { userId }, _sum: { amount: true } });
  return agg._sum.amount ?? 0;
}

/** Coins earned (amount > 0) in the trailing 7 days — drives the wallet's `weekly_earned`. */
export async function getWeeklyEarned(userId: string): Promise<number> {
  const since = new Date(Date.now() - WEEK_MS);
  const agg = await prisma.coinLedger.aggregate({
    where: { userId, amount: { gt: 0 }, createdAt: { gte: since } },
    _sum: { amount: true },
  });
  return agg._sum.amount ?? 0;
}

/** Idempotent earn. When (source, sourceId) is supplied and already recorded, the existing
 *  row is returned unchanged — so re-completing the same lesson/day can't double-award. */
export async function award(userId: string, input: LedgerInput) {
  const amount = Math.abs(Math.trunc(input.amount));
  if (input.source && input.sourceId) {
    const existing = await prisma.coinLedger.findFirst({
      where: { userId, source: input.source, sourceId: input.sourceId },
    });
    if (existing) return existing;
  }
  return prisma.coinLedger.create({
    data: {
      userId,
      amount,
      kind: 'earn',
      title: input.title,
      detail: input.detail ?? '',
      icon: input.icon ?? 'Sparkles',
      source: input.source ?? 'manual',
      sourceId: input.sourceId ?? null,
    },
  });
}

/** Spend coins. Reads balance and appends the debit inside one transaction; throws
 *  InsufficientCoinsError if the balance can't cover it. (For high-contention real money
 *  add SELECT … FOR UPDATE / a serializable isolation level; coins tolerate the small race.) */
export async function spend(userId: string, input: LedgerInput) {
  const amount = Math.abs(Math.trunc(input.amount));
  return prisma.$transaction(async (tx) => {
    const agg = await tx.coinLedger.aggregate({ where: { userId }, _sum: { amount: true } });
    const balance = agg._sum.amount ?? 0;
    if (balance < amount) throw new InsufficientCoinsError(balance, amount);
    return tx.coinLedger.create({
      data: {
        userId,
        amount: -amount,
        kind: 'spend',
        title: input.title,
        detail: input.detail ?? '',
        icon: input.icon ?? 'Gift',
        source: input.source ?? 'redeem',
        sourceId: input.sourceId ?? null,
      },
    });
  });
}

/** Human "when" label matching the app's history rows: "Today · 7:12 AM", "Yesterday", "3 days ago". */
export function formatWhen(d: Date, now = new Date()): string {
  const startOf = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const days = Math.round((startOf(now) - startOf(d)) / (24 * 60 * 60 * 1000));
  if (days <= 0) {
    const t = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    return `Today · ${t}`;
  }
  if (days === 1) return 'Yesterday';
  return `${days} days ago`;
}
