/**
 * When a failed or stalled recording fetch is tried again (pure, unit-tested). The game never waits
 * for recordings: until they arrive every note is a synthesised stand-in voice. A fetch that fails,
 * or hangs, is retried quietly in the background a few times, each wait longer than the last.
 */

/** Waits before retry 1, 2, 3 (ms); after the last the stand-in voices carry on. */
export const SAMPLE_RETRY_DELAYS_MS = [4000, 12000, 36000] as const;
/** One fetch is given up on after this long, so a hung connection counts as a failure (ms). */
export const SAMPLE_FETCH_TIMEOUT_MS = 25000;

/** The wait before retry number `attempt` (0 = the first retry), or null when no retries are left. */
export function retryDelayMs(attempt: number): number | null {
  return SAMPLE_RETRY_DELAYS_MS[attempt] ?? null;
}

/** A fetch that gives up after `SAMPLE_FETCH_TIMEOUT_MS`, so a hung connection fails and is retried. */
export function fetchWithTimeout(url: string): Promise<Response> {
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), SAMPLE_FETCH_TIMEOUT_MS);
  return fetch(url, { signal: abort.signal }).finally(() => clearTimeout(timer));
}
