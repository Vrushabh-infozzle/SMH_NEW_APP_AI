export type CoinKind = 'earn' | 'spend';

/** A single ledger entry in the coin history. */
export interface CoinTransaction {
  id: string;
  title: string;
  detail: string;
  when: string; // human label, e.g. "Today · 7:12 AM"
  amount: number; // positive magnitude; sign derives from `kind`
  kind: CoinKind;
  icon: string; // lucide icon name
}
