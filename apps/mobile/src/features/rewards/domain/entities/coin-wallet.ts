export type CoinCurrency = 'MGC' | 'Stars';

/** The member's coin balance, plus light context for the wallet card. */
export interface CoinWallet {
  balance: number;
  currency: CoinCurrency;
  weeklyEarned: number; // e.g. +105 this week
}
