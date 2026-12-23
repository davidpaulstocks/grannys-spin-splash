/**
 * FEEL, the power shot (docs/CARNIVAL_UNLOCK_MOMENT_STRATEGY.md 5.3): the first shot with a new
 * launcher is a mega version of itself. At the catch its spec is swapped for `powerSpec` (the same
 * payload, a bomb 1.6 times the size, a splash at least 170 px wide), so the aim's landing ring shows
 * the bigger splash while the player aims; hits look bigger while it is armed. The release is seen as
 * `fire.shots` rising; where that shot lands, the mega-splash. Then the launcher is put back, but only
 * if it is still the power spec (a launcher chosen in the Line-Up meanwhile is left alone).
 */

import { COLOUR } from '../../../utils/colour';
import type { CarnivalFire } from '../CarnivalFire';
import type { LauncherSpec } from '../launchers/launcher.types';
import type { ScenePieces } from '../sceneHosts';
import { powerAim } from './powerAim';
import { LOG, POWER } from './unlock.data';
import { powerSpec, powerWindowMs } from './unlockRules';

export class PowerShot {
  private _own: LauncherSpec | null = null;
  private _power: LauncherSpec | null = null;
  private _id = '';
  private _colour = 0;
  private _left = 0;
  private _clock = 0;
  private _armedAt = 0;
  private _lastShotAt = 0;
  private _releaseAt = -1;
  private _seenShots = 0;
  private _awaitLand = false;
  private _kills = 0;
  private _punch = { own: 1, armed: 1 };
  /** Rings of a mega-splash still to come: when, where, how big, what colour. */
  private readonly _rings: { at: number; x: number; y: number; s: number; c: number }[] = [];
  /** The power shot left the muzzle (the whoosh), and it landed (the boom, the hop). */
  onRelease: (() => void) | null = null;
  onMega: ((x: number, y: number) => void) | null = null;

  constructor(
    private readonly _fire: CarnivalFire,
    private readonly _pieces: ScenePieces,
  ) {}

  /** A power shot is loaded (or its window is still open). */
  get armed(): boolean {
    return this._power !== null;
  }

  /** Loads `shots` power shots into launcher `id` (just caught; `colour` its tier's). */
  arm(id: string, colour: number, shots: number): void {
    this.restore();
    const own = this._fire.launcher;
    this._own = own;
    this._power = powerSpec(own);
    this._fire.launcher = this._power;
    powerAim.zoneOnLock = true;
    this._id = id;
    this._colour = colour;
    this._left = Math.max(1, shots);
    this._armedAt = this._clock;
    this._lastShotAt = this._clock;
    this._releaseAt = -1;
    this._seenShots = this._fire.shots;
    const s = this._pieces.state;
    this._punch = { own: s.punch, armed: s.punch * POWER.punchMul };
    s.punch = this._punch.armed;
  }

  /** One frame of real time, ms. */
  update(dtMs: number): void {
    this._clock += dtMs;
    this._ringsDue();
    const own = this._own;
    if (!this._power || !own) return;
    const shots = this._fire.shots;
    const window = powerWindowMs(own);
    if (shots > this._seenShots) {
      this._lastShotAt = this._clock;
      // One release a press: a fan's bombs leave together, a burst's within its window.
      if (this._left > 0 && (this._releaseAt < 0 || this._clock - this._releaseAt >= window))
        this._release();
    }
    this._seenShots = shots;
    const spent = this._left <= 0 && this._clock - this._releaseAt >= window;
    const idle = this._clock - this._lastShotAt >= POWER.idleMs;
    if (spent || idle) this.restore();
  }

  private _release(): void {
    this._left--;
    this._releaseAt = this._clock;
    this._awaitLand = true;
    this._kills = this._pieces.state.kills;
    const m = this._fire.host.muzzle();
    this._pieces.fx().ring(m.x, m.y, POWER.releaseRing, this._colour);
    this.onRelease?.();
  }

  /** A bolt landed at (`x`, `y`): the first after a release is the mega-splash. */
  landed(x: number, y: number): void {
    if (!this._awaitLand) return;
    this._awaitLand = false;
    const fx = this._pieces.fx();
    const s = this._pieces.state;
    const colours = [this._fire.bombTint, this._colour, COLOUR.sunnyGold];
    POWER.ringScales.forEach((sc, i) =>
      this._rings.push({ at: this._clock + i * POWER.ringGapMs, x, y, s: sc, c: colours[i] ?? 0 }),
    );
    fx.splash(x, y, POWER.drops, POWER.reach, this._fire.bombTint);
    fx.confetti(x, y, POWER.confetti);
    s.slowMs = Math.max(s.slowMs, POWER.slowMs);
    this.onMega?.(x, y);
    const ms = Math.round(this._releaseAt - this._armedAt);
    console.info(`${LOG} power ${this._id} ms=${ms} hits=${Math.max(0, s.kills - this._kills)}`);
  }

  private _ringsDue(): void {
    for (let i = this._rings.length - 1; i >= 0; i--) {
      const r = this._rings[i];
      if (!r || r.at > this._clock) continue;
      this._pieces.fx().ring(r.x, r.y, r.s, r.c);
      this._rings.splice(i, 1);
    }
  }

  /** The launcher is itself again: put back only what is still the power shot's. */
  restore(): void {
    if (this._power && this._fire.launcher === this._power && this._own)
      this._fire.launcher = this._own;
    const s = this._pieces.state;
    if (this._power && s.punch === this._punch.armed) s.punch = this._punch.own;
    this._power = null;
    this._own = null;
    this._left = 0;
    powerAim.zoneOnLock = false;
  }

  destroy(): void {
    this.restore();
    this._rings.length = 0;
  }
}
