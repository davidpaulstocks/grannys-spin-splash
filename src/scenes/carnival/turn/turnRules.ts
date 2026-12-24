/**
 * What a turned phone keeps (Poki's mobile playtest of 24a: two players turned their phone mid-play, the
 * world restarted from its first wave and both left within two seconds). The world is still rebuilt the
 * new way up, but it comes back on the same wave of the same lap with the padlocks already broken, the
 * gold, the lap's counts and (through the jeopardy's own carry) the hearts. Pure, unit-tested.
 */

/** What the rebuilt world starts from. */
export interface TurnResume {
  readonly wave: number;
  readonly round: number;
  readonly broken: number;
  readonly wavesCleared: number;
  readonly waveInRound: number;
  readonly kills: number;
  readonly drenches: number;
  readonly roundMs: number;
  readonly roundGold: number;
  readonly bossTries: number;
}

/** The live counts read off the scene at the turn. */
export interface TurnSnapshot {
  readonly wave: number | undefined;
  readonly broken: number | undefined;
  readonly state: {
    readonly round: number;
    readonly wavesCleared: number;
    readonly waveInRound: number;
    readonly kills: number;
    readonly drenches: number;
    readonly roundMs: number;
    readonly roundGold: number;
    readonly bossTries: number;
  };
}

const whole = (n: number | undefined, lo: number, hi: number): number =>
  Math.min(hi, Math.max(lo, Math.floor(Number.isFinite(n) ? (n as number) : lo)));

/** The resume a turn carries (a fresh world, wave 1, has nothing worth keeping: null). */
export function turnResumeFrom(s: TurnSnapshot): TurnResume | null {
  const wave = whole(s.wave, 1, 1e6);
  const broken = whole(s.broken, 0, 3);
  if (wave <= 1 && broken === 0 && s.state.round === 0 && s.state.wavesCleared === 0) return null;
  return {
    wave,
    round: whole(s.state.round, 0, 1e6),
    // The cage's last padlock is only broken by the finale, which a turn waits out ('wait' in turnPlan).
    broken: Math.min(2, broken),
    wavesCleared: whole(s.state.wavesCleared, 0, 99),
    waveInRound: whole(s.state.waveInRound, 0, 99),
    kills: whole(s.state.kills, 0, 1e9),
    drenches: whole(s.state.drenches, 0, 1e9),
    roundMs: whole(s.state.roundMs, 0, 1e9),
    roundGold: whole(s.state.roundGold, 0, 1e12),
    bossTries: whole(s.state.bossTries, 0, 99),
  };
}

/** The resume in a scene's start data, or null when there is none (or it is not one). */
export function turnResumeIn(data: unknown): TurnResume | null {
  const t = (data as { turn?: unknown } | null | undefined)?.turn as Partial<TurnResume> | undefined;
  if (!t || typeof t !== 'object' || typeof t.wave !== 'number' || typeof t.broken !== 'number')
    return null;
  return t as TurnResume;
}
