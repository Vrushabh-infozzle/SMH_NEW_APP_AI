/** Runtime mock scenarios — flip to exercise every UI state (loading/empty/error). */
export type Scenario = 'happy' | 'empty' | 'error' | 'slow';

let current: Scenario = 'happy';

export const scenarios = {
  get: (): Scenario => current,
  set: (s: Scenario): void => {
    current = s;
  },
};

export const LATENCY: Record<Scenario, number> = {
  happy: 350,
  slow: 2500,
  empty: 350,
  error: 350,
};

export const delay = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
