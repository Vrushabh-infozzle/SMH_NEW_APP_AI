export interface Habit {
  id: string;
  title: string;
  icon: string;
  streak: number;
  doneToday: boolean;
  weekDots: boolean[]; // Mon..Sun completion, length 7
}

export interface HabitStat {
  label: string;
  value: string;
}

export interface HabitDetail {
  id: string;
  title: string;
  icon: string;
  frequency: string; // e.g. "Daily"
  streak: number;
  doneToday: boolean;
  gridDays: boolean[]; // last 14 days, true = completed
  stats: HabitStat[];
  notes: string;
  coinsReward: number; // coins for completing today
}
