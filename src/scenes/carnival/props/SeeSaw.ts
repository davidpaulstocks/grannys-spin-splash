/** The see-saw: shoot an end and the chick on the other end is flung across, landing on the end you shot. */

import Phaser from 'phaser';

import { audioOrchestra } from '../../../audio/AudioOrchestra';
import { waterSound } from '../../../audio/WaterSound';
import { saveManager } from '../../../systems/SaveManager';
import { propUsed } from '../../../systems/funnelBreakthrough';
import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { SEESAW } from './fixture.data';
import type { Rect } from './fixtureRules';
import { CHICK_R, PROP_ART } from './propArt';
import type { PropHost } from './propHost.types';
import { segmentHitsCircle } from './propRules';
import { chickPoint, newSeesaw, plankAngle, shootEnd, stepFlight, type End } from './seesawRules';

const DEPTH_PLANK = 21;
const DEPTH_CHICK = 22;
/** The pivot's height above the floor, px (the plank's middle). */
const PIVOT_UP = 40;

export class SeeSaw {
  private readonly _plank: Phaser.GameObjects.Image;
  private readonly _pivot: Phaser.GameObjects.Image;
  private readonly _chick: Phaser.GameObjects.Image;
  private readonly _shelf: Phaser.GameObjects.Image;
  private readonly _s = newSeesaw();
  private readonly _cx: number;
  private readonly _cy: number;
  private _started = false;
  private _best: number;
  private _from = { x: 0, y: 0 };

  constructor(
    private readonly _h: PropHost,
    spot: Rect,
  ) {
    this._cx = spot.x;
    this._cy = spot.y + spot.hh - PIVOT_UP;
    const mk = (key: string, depth: number, y: number) =>
      _h.scene.add.image(this._cx, y, key).setScale(BAKED_SCALE).setDepth(depth).setVisible(false);
    this._shelf = mk(PROP_ART.shelf, DEPTH_PLANK - 2, spot.y + spot.hh + 6);
    this._pivot = mk(PROP_ART.pivot, DEPTH_PLANK - 1, this._cy + 14);
    this._plank = mk(PROP_ART.plank, DEPTH_PLANK, this._cy);
    this._chick = mk(PROP_ART.chick, DEPTH_CHICK, this._cy);
    this._best = saveManager.load().propBests?.seesaw ?? 0;
    this._place();
  }

  show(): void {
    for (const i of [this._plank, this._pivot, this._chick, this._shelf]) i.setVisible(true);
  }

  /** Puts it away while a boss has the stage. */
  hide(): void {
    for (const i of [this._plank, this._pivot, this._chick, this._shelf]) i.setVisible(false);
  }

  /** Where an end's tip is right now. */
  private _tip(end: End): { x: number; y: number } {
    const a = plankAngle(this._s);
    const dir = end === 0 ? -1 : 1;
    return {
      x: this._cx + Math.cos(a) * SEESAW.halfLen * dir,
      y: this._cy + Math.sin(a) * SEESAW.halfLen * dir,
    };
  }

  private _place(): void {
    this._plank.setRotation(plankAngle(this._s));
    if (this._s.flight < 0) {
      const t = this._tip(this._s.chickEnd);
      this._chick.setPosition(t.x, t.y - CHICK_R).setRotation(0);
    }
  }

  /** A bolt moved from (x0, y0) to (x1, y1): water on an end shoots that end. */
  bolt(x0: number, y0: number, x1: number, y1: number, now: number): void {
    if (!this._plank.visible) return;
    for (const end of [0, 1] as const) {
      const t = this._tip(end);
      if (!segmentHitsCircle(x0, y0, x1, y1, t.x, t.y, SEESAW.endR)) continue;
      const from = this._tip(this._s.chickEnd);
      if (shootEnd(this._s, end, now)) {
        this._from = from;
        this._flung(end);
      }
    }
  }

  private _flung(end: End): void {
    if (!this._started) {
      this._started = true;
      propUsed('seesaw');
    }
    const t = this._tip(end);
    waterSound.impact('wood', 0, 1);
    this._h.fx.splash(t.x, t.y, 8, 1, COLOUR.waterBlue);
    this._h.fx.ring(this._from.x, this._from.y, 1.2, COLOUR.sunnyGold);
    this._h.fx.kick(false);
    if (this._s.flings >= 2) this._h.pay(SEESAW.pay, this._from.x, this._from.y - 30);
    if (this._s.flings >= SEESAW.showFrom)
      this._h.fx.float(this._cx, this._cy - 60, `${this._s.flings}!`, '#FFC93C', true);
    if (this._s.flings > this._best) {
      this._best = this._s.flings;
      const save = saveManager.load();
      saveManager.save({ ...save, propBests: { ...save.propBests, seesaw: this._best } });
    }
    this._place();
  }

  update(dtS: number): void {
    if (!this._plank.visible) return;
    const flying = this._s.flight >= 0;
    if (flying) {
      const share = this._s.flight / SEESAW.flightS;
      const to = this._tip(this._s.chickEnd === 0 ? 1 : 0);
      const p = chickPoint(
        { x: this._from.x, y: this._from.y - CHICK_R },
        { x: to.x, y: to.y - CHICK_R },
        share,
      );
      this._chick.setPosition(p.x, p.y).setRotation(share * Math.PI * 4);
    }
    if (stepFlight(this._s, dtS)) {
      const t = this._tip(this._s.chickEnd);
      this._h.fx.splash(t.x, t.y, 6, 0.8, COLOUR.waterBlue);
      audioOrchestra.accent('combo', 1 + (this._s.flings % 4));
    }
    this._place();
  }

  /** The state, for tests and the debug hook: the two tips and whether the chick is in the air. */
  info(): {
    flings: number;
    flying: boolean;
    chickEnd: End;
    tips: { x: number; y: number }[];
    best: number;
  } {
    return {
      flings: this._s.flings,
      flying: this._s.flight >= 0,
      chickEnd: this._s.chickEnd,
      tips: [this._tip(0), this._tip(1)],
      best: this._best,
    };
  }

  destroy(): void {
    for (const i of [this._plank, this._pivot, this._chick, this._shelf]) i.destroy();
  }
}
