/**
 * The rail spinners of a round: a few painted instruments riding drawn rails. They slide in after
 * 12 s of live play, retreat while the boss or the cage's final holds the stage, are real
 * targets (solid, assisted, chain-making, paying) and never go away. The scene creates one and
 * calls `update` per frame and `hittables` when it builds what a bolt may hit.
 */

import type Phaser from 'phaser';

import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import type { Bounds } from '../behaviours';
import type { Hittable } from '../CarnivalFire';
import type { CarnivalFx } from '../CarnivalFx';
import type { CarnivalHits } from '../CarnivalHits';
import { goldMultiplier } from '../carnivalRules';
import type { CarnivalState } from '../carnivalState';
import { bakeTrack } from './railArt';
import { setRailAssist } from './railAssist';
import { placeIndexOf, railIcons } from './railIcons';
import {
  chooseRails,
  isTall,
  layoutFor,
  payFor,
  railCount,
  type RailPath,
  type Zone,
} from './railRules';
import { RailSpinner } from './RailSpinner';
import {
  FULL_COINS,
  FULL_RING_MS,
  FULL_SPARKS,
  LINE_PASS_S,
  OVAL_LAP_S,
  RAIL_R,
  RAILS_FROM_MS,
} from './rails.data';

export interface RailHost {
  readonly scene: Phaser.Scene;
  readonly state: CarnivalState;
  readonly placeId: string;
  fx(): CarnivalFx;
  hits(): CarnivalHits;
  bounds(): Bounds;
  /** The player's pace (1 when the tempo lock is off). */
  pace(): number;
  zones(): Zone[];
}

export class RailSet {
  private _spinners: RailSpinner[] = [];
  private _liveMs = 0;
  private _round: number;
  private _ringLeft = 0;
  private _built = false;

  constructor(private readonly _h: RailHost) {
    this._round = _h.state.round;
    (window as unknown as { __railsDebug?: unknown }).__railsDebug = {
      spinners: () =>
        this._spinners.map((s) => ({
          x: s.x,
          y: s.y,
          spin: s.spin,
          presence: s.presence,
          seat: s.seat,
        })),
      hit: (i: number) =>
        this._strike(this._spinners[i], this._spinners[i]?.x ?? 0, this._spinners[i]?.y ?? 0),
      liveMs: () => this._liveMs,
    };
  }

  /** What bolts may hit now: the spinners that are far enough in. */
  hittables(): Hittable[] {
    return this._spinners.filter((s) => s.hittable).map((s) => s.hit);
  }

  /**
   * One frame. `dtS` is world seconds; `retreat` is true while the boss or the cage's final has the
   * stage. Live play is counted here, and a new round starts the count again.
   */
  update(dtS: number, retreat: boolean): void {
    const s = this._h.state;
    if (s.round !== this._round) {
      this._round = s.round;
      this.reset();
    }
    if (s.live && s.mode === 'play') this._liveMs += dtS * 1000;
    const due = this._liveMs >= RAILS_FROM_MS;
    if (due && !this._built) this._build();
    const present = due && !retreat && s.mode === 'play';
    const pace = this._h.pace();
    this._ringLeft -= dtS * 1000;
    const ringNow = this._ringLeft <= 0;
    if (ringNow) this._ringLeft = FULL_RING_MS;
    for (const sp of this._spinners) {
      sp.update(dtS, pace, present);
      if (ringNow && sp.full && sp.hittable) this._h.fx().ring(sp.x, sp.y, 1.4, COLOUR.sunnyGold);
    }
    setRailAssist(
      this._spinners
        .filter((sp) => sp.hittable)
        .map((sp) => ({ id: sp.hit.id, t: { x: sp.x, y: sp.y, r: sp.hit.r } })),
    );
  }

  /** Puts them away and starts the live count again (a round ended or began). */
  reset(): void {
    for (const sp of this._spinners) sp.destroy();
    this._spinners = [];
    this._built = false;
    this._liveMs = 0;
    setRailAssist([]);
  }

  destroy(): void {
    this.reset();
    (window as unknown as { __railsDebug?: unknown }).__railsDebug = undefined;
  }

  private _build(): void {
    this._built = true;
    const h = this._h;
    const index = placeIndexOf(h.placeId);
    const b = h.bounds();
    const paths: RailPath[] = chooseRails(
      layoutFor(h.placeId, index, isTall(b)),
      railCount(index),
      b,
      h.zones(),
    );
    const icons = railIcons(h.placeId);
    paths.forEach((path, i) => {
      const icon = icons[i % Math.max(1, icons.length)];
      if (!icon) return;
      const spinner: RailSpinner = new RailSpinner(
        h.scene,
        path,
        bakeTrack(h.scene, path),
        icon.icon,
        icon.seat,
        i,
        path.kind === 'line' ? LINE_PASS_S : OVAL_LAP_S,
        { left: view.left, right: view.right },
        { hitAt: (x: number, y: number) => this._strike(spinner, x, y) },
      );
      this._spinners.push(spinner);
    });
  }

  /** A bolt reached `spinner` at (x, y): it spins up, the chain goes on, the gold lump is paid. */
  private _strike(spinner: RailSpinner | undefined, x: number, y: number): void {
    if (!spinner || !spinner.hittable) return;
    const h = this._h;
    const fx = h.fx();
    const r = spinner.strike();
    const chain = h.hits().railHit(spinner.seat, x, y);
    const gold = Math.max(1, Math.round(payFor(r.spin) * goldMultiplier(chain)));
    h.hits().pay(gold, spinner.x, spinner.y);
    fx.float(
      spinner.x,
      spinner.y - RAIL_R * 1.3,
      `+${gold}`,
      r.becameFull ? '#FFC93C' : '#F5F2E8',
      r.becameFull,
    );
    fx.ring(spinner.x, spinner.y, 0.9, COLOUR.waterBlue);
    if (r.becameFull) {
      fx.coins(spinner.x, spinner.y, FULL_COINS);
      fx.confetti(spinner.x, spinner.y, FULL_SPARKS);
      fx.ring(spinner.x, spinner.y, 1.8, COLOUR.sunnyGold);
    }
  }
}
