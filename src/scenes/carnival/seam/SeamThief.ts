/**
 * The seam thief (M3): when the cage bursts and the creature leaps, a cheeky magpie snatches the
 * gold record the player has just won and runs off the right edge. In the next round he is on a
 * signpost with it; one shot brings it back with a coin shower, and he gives up within 15 s
 * anyway. Once a session, never during the freeing itself. Behind `?arm=seam:off`.
 */

import Phaser from 'phaser';

import { audioOrchestra } from '../../../audio/AudioOrchestra';
import { SPRITE_KEYS } from '../../../assets/keys';
import { seamCrossing } from '../../../systems/funnelBreakthrough';
import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import type { ExtrasView } from '../CarnivalExtras';
import type { PropHost } from '../props/propHost.types';
import { restingZones } from '../props/fixtureZones';
import { segmentHitsCircle } from '../props/propRules';
import { bakeSeamArt, RECORD_HALF, SEAM_ART } from './seamArt';
import { SEAM, THIEF_ID } from './seam.data';
import {
  newSeam,
  perchSpot,
  seamBusy,
  stepSeam,
  type SeamEvent,
  type SeamMachine,
} from './seamRules';
import { markSeamUsed, seamUsed } from './seamSession';

const DEPTH = 60;
const FLY_MS = 700;
const LEAVE_MS = 900;
const WINK_MS = 260;
/** The record's scale at rest: its baked size is `2 * RECORD_HALF` logical px. */
const PRIZE_S = (BAKED_SCALE * SEAM.prizePx) / (2 * RECORD_HALF);

export class SeamThief {
  private readonly _m: SeamMachine = newSeam();
  private readonly _thief: Phaser.GameObjects.Image;
  private readonly _prize: Phaser.GameObjects.Image;
  private readonly _sign: Phaser.GameObjects.Image;
  private readonly _twinkle: Phaser.GameObjects.Image;
  private _centre = { x: 0, y: 0 };
  private _perch = { x: 0, y: 0 };
  private _shot = false;
  private _hit = false;
  private _flyMs = -1;
  private _flyFrom = { x: 0, y: 0 };
  private _leaveMs = -1;
  private _leaveFrom = { x: 0, y: 0 };
  private _perchedMs = 0;
  private _winkMs = 0;
  private _gaveUp = false;
  private _log: SeamEvent[] = [];

  constructor(private readonly _h: PropHost) {
    bakeSeamArt(_h.scene);
    const key = SPRITE_KEYS.visitor(THIEF_ID);
    const have = _h.scene.textures.exists(key);
    this._thief = _h.scene.add
      .image(0, 0, have ? key : SEAM_ART.standIn)
      .setDepth(DEPTH)
      .setVisible(false);
    if (have) this._thief.setScale(SEAM.thiefPx / Math.max(this._thief.width, this._thief.height));
    else this._thief.setScale(BAKED_SCALE * 2);
    this._prize = _h.scene.add
      .image(0, 0, SEAM_ART.record)
      .setScale(PRIZE_S)
      .setDepth(DEPTH + 1)
      .setVisible(false);
    this._sign = _h.scene.add
      .image(0, 0, SEAM_ART.sign)
      .setScale(BAKED_SCALE)
      .setDepth(DEPTH - 1)
      .setVisible(false);
    this._twinkle = _h.scene.add
      .image(0, 0, SEAM_ART.twinkle)
      .setScale(BAKED_SCALE)
      .setDepth(DEPTH + 2)
      .setVisible(false);
    this._centre = {
      x: view.centreX,
      y: _h.bounds.top + (_h.bounds.bottom - _h.bounds.top) * 0.5,
    };
  }

  /** True while the freed round must hold its ending for him. */
  get busy(): boolean {
    return seamBusy(this._m);
  }

  /** A bolt moved from (x0, y0) to (x1, y1): any bolt is a shot fired; one on the perched thief is a hit. */
  bolt(x0: number, y0: number, x1: number, y1: number): void {
    this._shot = true;
    if (this._m.phase !== 'perched') return;
    if (segmentHitsCircle(x0, y0, x1, y1, this._thief.x, this._thief.y, SEAM.hitRadius))
      this._hit = true;
  }

  /** One frame: `dtS` world seconds. */
  update(dtS: number, v: ExtrasView): void {
    const dtMs = dtS * 1000;
    const events = stepSeam(
      this._m,
      {
        dtMs,
        round: v.round,
        mode: v.mode,
        bursting: v.bursting,
        finished: v.finished,
        shot: this._shot,
        hit: this._hit,
      },
      seamUsed(),
    );
    this._shot = false;
    this._hit = false;
    for (const e of events) this._on(e);
    this._motion(dtMs);
  }

  private _on(e: SeamEvent): void {
    this._log.push(e);
    const h = this._h;
    const c = this._centre;
    switch (e) {
      case 'start':
        markSeamUsed();
        seamCrossing('start');
        break;
      case 'prize':
        this._prize.setVisible(true).setPosition(c.x, c.y).setAngle(0);
        h.fx.ring(c.x, c.y, 2, COLOUR.sunnyGold);
        h.fx.confetti(c.x, c.y, 16);
        audioOrchestra.accent('powerup', 2);
        break;
      case 'snatch':
        this._thief.setVisible(true);
        break;
      case 'grab':
        h.fx.ring(c.x, c.y, 1.4, COLOUR.cloud);
        this._wink(c.x + 40, c.y - 70);
        audioOrchestra.accent('combo', 1);
        break;
      case 'gone':
        this._thief.setVisible(false);
        this._prize.setVisible(false);
        break;
      case 'perch':
        this._perch = perchSpot(h.bounds, restingZones(h.bounds));
        this._sign.setPosition(this._perch.x, this._perch.y + 20).setVisible(true);
        this._thief.setVisible(true).setScale(Math.abs(this._thief.scaleX), this._thief.scaleY);
        this._prize.setVisible(true);
        this._perchedMs = 0;
        h.fx.ring(this._perch.x, this._perch.y - 40, 1.6, COLOUR.danger);
        this._wink(this._perch.x + 30, this._perch.y - 80);
        break;
      case 'complete':
        seamCrossing('complete');
        break;
      case 'recovered-shot':
      case 'recovered-timeout':
        this._recovered(e === 'recovered-shot');
        break;
    }
  }

  private _wink(x: number, y: number): void {
    this._twinkle.setPosition(x, y).setVisible(true).setAlpha(1).setScale(BAKED_SCALE);
    this._winkMs = WINK_MS;
  }

  /** The prize is back: it flies to the counter, the thief is gone, coins rain. Shot pays in full, given up half. */
  private _recovered(shot: boolean): void {
    const h = this._h;
    this._gaveUp = !shot;
    this._flyMs = 0;
    this._flyFrom = { x: this._prize.x, y: this._prize.y };
    this._leaveMs = 0;
    this._leaveFrom = { x: this._thief.x, y: this._thief.y };
    const share = shot ? 1 : 0.5;
    h.fx.ring(this._thief.x, this._thief.y, 2.5, COLOUR.sunnyGold);
    h.fx.confetti(this._thief.x, this._thief.y, shot ? 24 : 10);
    h.fx.coinRain(Math.round(SEAM.coinShower * share));
    h.fx.float(
      this._thief.x,
      this._thief.y - 70,
      shot ? 'GOT IT BACK!' : 'DROPPED IT!',
      '#FFC93C',
      true,
    );
    h.fx.kick(shot);
    h.pay(Math.round(SEAM.pay * share), this._thief.x, this._thief.y);
    audioOrchestra.accent(shot ? 'cheer' : 'combo', shot ? 1 : 3);
    this._sign.setVisible(true);
  }

  private _motion(dtMs: number): void {
    const m = this._m;
    const b = this._h.bounds;
    const c = this._centre;
    if (m.phase === 'run') {
      const p = Math.min(1, m.ms / SEAM.runMs);
      const g = SEAM.grabShare;
      if (p < g) {
        const k = p / g;
        const e = k * k;
        this._thief.setPosition(
          b.left - 120 + (c.x - 20 - (b.left - 120)) * e,
          c.y - 170 + 170 * e - 40 * Math.sin(k * Math.PI),
        );
        this._thief.setFlipX(false);
      } else {
        const k = (p - g) / (1 - g);
        this._thief.setPosition(
          c.x - 20 + (b.right + 200 - (c.x - 20)) * k,
          c.y - 260 * Math.sin(k * Math.PI * 0.65) - 10 * k,
        );
        this._prize.setPosition(this._thief.x + 6, this._thief.y + 46).setAngle(k * 720);
      }
    } else if (m.phase === 'prize') {
      const k = Math.min(1, m.ms / 360);
      const bob = Math.sin(m.ms * 0.006) * 6;
      this._prize
        .setPosition(c.x, c.y + bob)
        .setScale(PRIZE_S * (0.2 + 0.8 * Math.min(1, k * 1.2)) * (1 + 0.15 * Math.sin(k * Math.PI)))
        .setAngle(m.ms * 0.25);
    } else if (m.phase === 'perched') {
      this._perchedMs += dtMs;
      const bob = Math.sin(this._perchedMs * 0.008) * 4;
      this._thief.setPosition(this._perch.x, this._perch.y - SEAM.thiefPx * 0.42 + bob);
      this._prize
        .setPosition(this._perch.x - 62, this._perch.y - 20 + bob)
        .setAngle(this._perchedMs * 0.1);
      const late = 1 - (SEAM.recoverWithinMs - m.ms) / SEAM.recoverWithinMs;
      this._thief.setAlpha(late > 0.7 && Math.sin(this._perchedMs * 0.02) > 0 ? 0.7 : 1);
      if (this._perchedMs % SEAM.winkEveryMs < dtMs)
        this._wink(this._thief.x + 34, this._thief.y - 26);
    }
    if (this._flyMs >= 0) this._flyPrize(dtMs);
    if (this._leaveMs >= 0) this._leaveThief(dtMs);
    if (this._winkMs > 0) {
      this._winkMs = Math.max(0, this._winkMs - dtMs);
      this._twinkle.setAlpha(this._winkMs / WINK_MS).setAngle(this._winkMs);
      if (this._winkMs === 0) this._twinkle.setVisible(false);
    }
  }

  private _flyPrize(dtMs: number): void {
    this._flyMs += dtMs;
    const k = Math.min(1, this._flyMs / FLY_MS);
    const to = this._h.fx.counter;
    const e = k * k * (3 - 2 * k);
    this._prize
      .setPosition(
        this._flyFrom.x + (to.x - this._flyFrom.x) * e,
        this._flyFrom.y + (to.y - this._flyFrom.y) * e - 90 * Math.sin(k * Math.PI),
      )
      .setAngle(k * 540)
      .setVisible(true);
    if (k >= 1) {
      this._flyMs = -1;
      this._prize.setVisible(false);
    }
  }

  private _leaveThief(dtMs: number): void {
    this._leaveMs += dtMs;
    const k = Math.min(1, this._leaveMs / LEAVE_MS);
    const dir = this._gaveUp ? 1 : this._leaveFrom.x > view.centreX ? 1 : -1;
    this._thief.setAlpha(1 - k * k);
    this._thief.setPosition(
      this._leaveFrom.x + dir * 700 * k,
      this._leaveFrom.y - 380 * k + 500 * k * k * (this._gaveUp ? 0 : 1),
    );
    this._thief.setAngle(this._gaveUp ? 0 : dir * 720 * k);
    this._sign.setY(this._perch.y + 20 + 260 * k * k).setAlpha(1 - k);
    if (k >= 1) {
      this._leaveMs = -1;
      this._thief.setVisible(false);
      this._sign.setVisible(false);
    }
  }

  /** The machine, for tests and the debug hook. */
  info(): { phase: string; busy: boolean; round: number; log: SeamEvent[]; x: number; y: number } {
    return {
      phase: this._m.phase,
      busy: this.busy,
      round: this._m.round,
      log: [...this._log],
      x: this._thief.x,
      y: this._thief.y,
    };
  }

  destroy(): void {
    for (const i of [this._thief, this._prize, this._sign, this._twinkle]) i.destroy();
  }
}
