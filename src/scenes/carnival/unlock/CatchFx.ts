/**
 * What the screen does at OPEN and CATCH (docs/CARNIVAL_UNLOCK_MOMENT_STRATEGY.md 5.1 and 5.2): the
 * screen's edges glow in the tier's colour and every creature hops as the prize opens; at the catch
 * the new launcher arrives bigger than life and settles (the hero swell on `rigTuning.boost`, put
 * back to exactly 1 at the end and on destroy), a third ring from rank 3, a short buzz on a phone that
 * can. Never white; no edge glow and no bounce with reduced motion; a heart lost ends the glow at once.
 */

import type Phaser from 'phaser';

import { LOW_POWER } from '../../../config';
import { rigTuning } from '../../show/rig/rigRules';
import type { CarnivalFx } from '../CarnivalFx';
import { vibrate } from '../jeopardy/damageAudio';
import { EdgeVignette } from '../jeopardy/EdgeVignette';
import { bakeFeelArt } from '../jeopardy/feelArt';
import type { ScenePieces } from '../sceneHosts';
import { CATCH, OPEN } from './unlock.data';
import { swellAt, type UnlockFeel } from './unlockRules';

/** The system's "reduce motion" setting. */
export function reducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false)
  );
}

export class CatchFx {
  private readonly _edge: EdgeVignette;
  private readonly _reduced = reducedMotion();
  private _swellMs = -1;
  private _rank = 0;
  private _colour = 0;
  /** A big moment's later edge pulses: ms until each is due. */
  private _pulses: number[] = [];
  private _peak = 0;
  /** The tallest the swell has made the rig, this catch (the debug read-out). */
  peakBoost = 1;

  constructor(
    scene: Phaser.Scene,
    private readonly _fx: CarnivalFx,
    private readonly _pieces: ScenePieces,
  ) {
    bakeFeelArt(scene);
    this._edge = new EdgeVignette(scene, LOW_POWER);
  }

  /** The swell is running. */
  get swelling(): boolean {
    return this._swellMs >= 0;
  }

  /** OPEN: the edges glow in `colour` (three pulses for a big moment) and every live creature hops. */
  open(colour: number, feel: UnlockFeel, big = false): void {
    this._colour = colour;
    this._peak = feel.edgePeak;
    if (!this._reduced) this._edge.warm(feel.edgePeak, OPEN.edgeFadeMs, colour);
    this._pulses =
      big && !this._reduced
        ? Array.from({ length: OPEN.bigEdgePulses - 1 }, (_, i) => (i + 1) * OPEN.bigEdgeGapMs)
        : [];
    this.hop();
  }

  /** Every creature on the wall gives one hop (no damage, no pay: a gasp). */
  hop(): void {
    for (const t of this._pieces.field().list) if (t.alive) t.squash = Math.max(t.squash, OPEN.hop);
  }

  /** CATCH at `at` (her hands): the swell, a third ring from rank 3, the buzz. */
  catch(at: { x: number; y: number }, rank: number, colour: number, feel: UnlockFeel): void {
    this._rank = rank;
    this._swellMs = 0;
    this.peakBoost = 1;
    this._apply();
    if (feel.thirdRing) this._fx.ring(at.x, at.y, CATCH.thirdRing, colour);
    vibrate(CATCH.buzz);
  }

  /** A heart was lost: red is the news, the tier's glow ends at once. */
  heartLost(): void {
    this._pulses = [];
    this._edge.warm(0, 1, this._colour);
  }

  /** One frame of real time, ms. */
  update(dtMs: number): void {
    this._edge.update(dtMs);
    this._pulses = this._pulses.map((ms) => ms - dtMs);
    if (this._pulses.some((ms) => ms <= 0)) {
      this._pulses = this._pulses.filter((ms) => ms > 0);
      this._edge.warm(this._peak, OPEN.edgeFadeMs, this._colour);
    }
    if (this._swellMs < 0) return;
    this._swellMs += dtMs;
    this._apply();
  }

  private _apply(): void {
    const s = swellAt(this._swellMs, this._rank, this._reduced);
    rigTuning.boost = s;
    this.peakBoost = Math.max(this.peakBoost, s);
    if (this._swellMs >= CATCH.swellMs) {
      rigTuning.boost = 1;
      this._swellMs = -1;
    }
  }

  /** Puts the rig back to its own size now. */
  settle(): void {
    rigTuning.boost = 1;
    this._swellMs = -1;
  }

  destroy(): void {
    this.settle();
    this._edge.destroy();
  }
}
