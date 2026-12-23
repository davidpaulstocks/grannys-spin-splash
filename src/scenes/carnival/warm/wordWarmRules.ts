/** The words warm-up's plain helpers (pure, unit-tested): which characters, a few a job. */

/** The unique characters of `s`, in order. */
export function uniqueChars(s: string): string {
  return [...new Set(s)].join('');
}

/** Splits `chars` into runs of `n` (the warm-up's jobs). */
export function chunk(chars: string, n: number): string[] {
  const out: string[] = [];
  for (let i = 0; i < chars.length; i += n) out.push(chars.slice(i, i + n));
  return out;
}
