type Details = Record<string, string | number | boolean>;

export interface TrackedEvent {
  name: string;
  details: Details;
  /** When it happened, in ms since 1970 */
  at: number;
}

/** Waits here until tracking.ts, which loads after the page, picks it up */
export const queue: TrackedEvent[] = [];

/** Notes something a visitor did. Never pass anything they typed. */
export const track = (name: string, details: Details = {}) => {
  queue.push({ name, details, at: Date.now() });
};
