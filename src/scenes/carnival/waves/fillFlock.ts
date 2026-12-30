/**
 * The flock between waves: the wash leaves the wall truly empty for the clear, breather and tease
 * (about 3 s), so three coin balloons cross it as soon as the water has gone by and the player always has
 * something to splash (docs/PFT_PASS_PLAN_2026-12-24.md, bet C part 2). They are ordinary one-hit
 * balloons, so their gold goes through the usual pay (and the padlock's gold still needs the player's own
 * shot). Never before a boss, never in the last wave's clear, never on top of a wall that is already full.
 */

import { SPECTACLE } from '../spectacle/spectacle.data';
import { spectacleNow } from '../spectacle/spectacleRules';
import { CALM_WAVES } from '../calm/calm.data';
import { pick } from '../calm/calmRules';
import type { ScenePieces } from '../sceneHosts';
import type { WaveDirector } from '../waveDirector';
import { setOf } from '../worlds/gangSets';
import { FLOCK_WP8 } from './thin.data';
import { waveFlowEnabled } from './thinRules';

/** The balloons of one flock. */
export const FLOCK_SIZE = 3;
/** The def they are made from (a plain, one-hit riser). */
export const FLOCK_DEF = 'balloons';

/** What a place's flock is made of: the Garden's balloons, and in a place with its own gang its own loot (nothing cute and foreign is thrown there). */
export function flockDefFor(place: string | undefined): string {
  const set = place === 'garden' ? undefined : setOf(place);
  return set?.loot[0] ?? FLOCK_DEF;
}
/** Gap between the balloons of a flock, ms. */
export const FLOCK_GAP_MS = 260;
/** The flock starts once the clear has run this long, ms (the wash's sweep, 500 ms, is nearly over and the balloons take time to rise). */
export const FLOCK_AFTER_MS = 450;
/** No flock if this many are already on the wall. */
export const FLOCK_SKIP_ALIVE = 3;

/** What the rule reads of the director. */
export interface FlockView {
  readonly directorPhase: string;
  readonly approaching: boolean;
  readonly flowPhase: string;
  readonly phaseMs: number;
}

/** Whether a flock should be sent now (pure): the clear of a wave that is not the last, past the wash. */
export function flockDue(v: FlockView, alive: number, afterMs: number = FLOCK_AFTER_MS): boolean {
  return (
    v.directorPhase === 'waves' &&
    !v.approaching &&
    // The simple beats are short (the clear is about 0.7 s): a flock not sent by then goes with the breather or tease.
    (v.flowPhase === 'breather' ||
      v.flowPhase === 'tease' ||
      (v.flowPhase === 'clear' && v.phaseMs >= afterMs)) &&
    alive < pick(FLOCK_SKIP_ALIVE, CALM_WAVES.flock.skipAlive)
  );
}

export class FillFlock {
  /** Balloons still to send, and the ms to the next. */
  private _left = 0;
  private _gap = 0;
  /** True once this clear has had its flock (so it is sent once). */
  private _sent = false;

  constructor(private readonly _p: ScenePieces) {}

  /** One frame (`dtMs` game time), called by the wave show after the director's step. */
  frame(director: WaveDirector, dtMs: number): void {
    const st = director.stage;
    if (st.phase !== 'clear' && st.phase !== 'breather' && st.phase !== 'tease') this._sent = false;
    const field = this._p.field();
    if (!this._sent && this._left === 0) {
      const alive = field.count((t) => !t.isBoss && t.def.kind !== 'singer' && t.state === 'live');
      const view = {
        directorPhase: director.phase,
        approaching: director.approaching,
        flowPhase: st.phase,
        phaseMs: st.phaseMs,
      };
      const fast = spectacleNow() && waveFlowEnabled();
      // The clear's wash is about to take what stands there, so the wall's count says nothing: the flock goes.
      if (flockDue(view, fast ? 0 : alive, fast ? FLOCK_WP8.afterMs : FLOCK_AFTER_MS)) {
        this._sent = true;
        this._left = fast
          ? FLOCK_WP8.size
          : spectacleNow()
            ? SPECTACLE.flockSize
            : pick(FLOCK_SIZE, CALM_WAVES.flock.size);
        this._gap = 0;
      }
    }
    if (this._left === 0) return;
    if (director.approaching) {
      this._left = 0;
      return;
    }
    this._gap -= dtMs;
    if (this._gap > 0) return;
    this._gap = spectacleNow() && waveFlowEnabled() ? FLOCK_WP8.gapMs : FLOCK_GAP_MS;
    this._left--;
    field.spawn(flockDefFor(this._p.placeId), { speedScale: 1, hpScale: 1 });
  }
}
