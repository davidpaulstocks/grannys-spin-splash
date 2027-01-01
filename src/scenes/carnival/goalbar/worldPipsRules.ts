/** How many locked worlds stand after number `n` of `total` in the HUD's ladder: three, fewer at the journey's end (pure, unit-tested). */
export const pipsAhead = (n: number, total: number): number => Math.max(0, Math.min(3, total - n));
