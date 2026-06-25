/** A way to earn coins, shown in the "How to earn" grid/list. */
export interface EarnRule {
  icon: string; // lucide icon name
  title: string;
  detail: string; // sub line, e.g. "Any tracked habit"
  coins: number;
}
