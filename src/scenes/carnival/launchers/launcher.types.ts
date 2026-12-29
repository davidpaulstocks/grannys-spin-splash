/** The shapes of the sling launchers: an archetype (how a family of blasters launches) and the spec a blaster resolves to. */

export type LauncherId =
  | 'bomb'
  | 'lobber'
  | 'triple'
  | 'bouncer'
  | 'piercer'
  | 'puddle'
  | 'rapid'
  | 'wide'
  // Built behind the `pay` arm (launchers/payloads/): thrown only with `?arm=pay:on`.
  | 'volley'
  | 'cluster'
  | 'roller'
  | 'mega'
  // Phase 2, behind the same arm.
  | 'seeker'
  | 'geyser'
  | 'sticky'
  | 'boomerang'
  // The last launcher's own payload (round 3): a volley of small clusters, thrown by nothing else.
  | 'macaron'
  // Phase 3 (round 4), behind the same arm.
  | 'rain'
  | 'pinball'
  | 'wave'
  | 'bola'
  | 'freeze'
  | 'vortex';

/** One launcher family at its first stage; `launcherFor` grows it up the ladder. */
export interface Archetype {
  readonly id: LauncherId;
  readonly label: string;
  /** Scales the screen-relative pull: under 1 is a quick light pull, over 1 a long heavy one. */
  readonly pullScale: number;
  /** Range curve exponent (above 1 is gentler in the first half of the pull). */
  readonly rangeCurve: number;
  /** Time to fill a full pull, ms (a quick pull can still fire at a lower power at once). */
  readonly drawMs: number;
  /** Flight speed and bomb size, against the plain bomb. */
  readonly speed: number;
  readonly size: number;
  /** Bombs side by side (a fan of `fanStep` rad) and bombs one after another (`burst`, `burstGapMs`). */
  readonly fan: number;
  readonly fanStep: number;
  readonly burst: number;
  readonly burstGapMs: number;
  /** Splash radius px (the landing ring is drawn this wide), extra bounces, extra pierces, puddle seconds and radius. */
  readonly splash: number;
  readonly bounces: number;
  readonly pierce: number;
  readonly puddleS: number;
  readonly puddleR: number;
  /** Camera shake on landing, 0 for none. */
  readonly shake: number;
}

/** A blaster's launcher: its archetype with the stage and power rating applied. */
export interface LauncherSpec extends Archetype {
  /** 0 to 3: how far up the ladder the blaster stands. */
  readonly stage: number;
  readonly gunId: string;
  /** The payload program is on (`?arm=pay:on`): its bombs fly by time (launchers/flight/). */
  readonly pay?: boolean;
  /** A volley's balloons or a cluster's bomblets: the stage's number, or the catalogue row's. */
  readonly count?: number;
  /** A mega's aftershock ring, px (0 before its stage brings one). */
  readonly aftershock?: number;
  /** A cluster's bomblet splash, px. */
  readonly bomblet?: number;
  /** A roller's splash on every thing it bowls, px (0 before its stage). */
  readonly bowl?: number;
  /** A slow engine's splash where its bolt ends (`payloads/slowWide.ts`), px. */
  readonly landSplash?: number;
  /** How long a geyser's columns stand, s (its columns are `count`, its burst at their foot `splash`). */
  readonly columnS?: number;
  /** How far round a sticky blob catches what touches it, px. */
  readonly catchPx?: number;
  /** The small ones each of the Macaron Blaster's macarons bursts into. */
  readonly bomblets?: number;
  /** Its reload against its family's (the ladder floor's last lever, `payloads/ladderFloor.ts`); absent: 1. */
  readonly reloadMul?: number;
  /** Where a throw is one bomb (`onebomb/`): what a hit pays against the plain bomb's; absent: 1. */
  readonly hitPay?: number;
  /**
   * A phase-3 payload's own reach, px: a rain's column width, a wave's band, a bola's bar, a freeze's or
   * a vortex's radius (the floor's splash lever widens it). Its time is `columnS`.
   */
  readonly areaPx?: number;
}
