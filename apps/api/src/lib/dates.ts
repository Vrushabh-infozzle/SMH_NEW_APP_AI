/** Day-key helpers (local time). Habit/challenge/meal day-keying uses 'YYYY-MM-DD' strings. */

export function dateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function todayKey(): string {
  return dateKey(new Date());
}

export function addDays(d: Date, n: number): Date {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

/** Last N day-keys ending today, oldest → newest (length N). */
export function lastNDateKeys(n: number): string[] {
  const today = new Date();
  const out: string[] = [];
  for (let i = n - 1; i >= 0; i--) out.push(dateKey(addDays(today, -i)));
  return out;
}

/** Mon..Sun day-keys of the current week (length 7). */
export function weekDateKeys(): string[] {
  const today = new Date();
  const dow = (today.getDay() + 6) % 7; // 0 = Monday
  const monday = addDays(today, -dow);
  return Array.from({ length: 7 }, (_, i) => dateKey(addDays(monday, i)));
}

/** Consecutive-day streak ending today (or yesterday if today isn't done yet). */
export function streakFrom(doneKeys: Set<string>): number {
  let streak = 0;
  let cursor = new Date();
  if (!doneKeys.has(dateKey(cursor))) cursor = addDays(cursor, -1);
  while (doneKeys.has(dateKey(cursor))) {
    streak++;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

/** "08:00 AM" style clock label. */
export function clockLabel(d: Date): string {
  return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

/** "2m ago" / "1h ago" / "3d ago" — notification-style relative label. */
export function relativeShort(d: Date, now = new Date()): string {
  const s = Math.max(0, Math.floor((now.getTime() - d.getTime()) / 1000));
  if (s < 60) return 'now';
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const days = Math.floor(h / 24);
  if (days < 7) return `${days}d ago`;
  const w = Math.floor(days / 7);
  if (w < 5) return `${w}w ago`;
  return `${Math.floor(days / 30)}mo ago`;
}

/** "now" / "2h" / "5h" / "3d" — community-style compact relative label. */
export function relativeCompact(d: Date, now = new Date()): string {
  const s = Math.max(0, Math.floor((now.getTime() - d.getTime()) / 1000));
  if (s < 60) return 'now';
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  const days = Math.floor(h / 24);
  if (days < 7) return `${days}d`;
  return `${Math.floor(days / 7)}w`;
}
