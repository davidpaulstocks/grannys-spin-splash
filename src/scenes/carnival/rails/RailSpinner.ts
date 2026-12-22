/**
 * One rail spinner: the old spinner disc (baked blades and glow) with a painted instrument on its
 * hub, riding a rail. A fixture: hits wobble it and spin it up, never remove it.
 */

import type Phaser from 'phaser';

import type { InstrumentIconId } from '../../../audio/orchestra/icons';
import { SPINNER_DEFS } from '../../../entities/spinner/spinner.data';
import { SpinnerState, type SpinnerDef } from '../../../entities/spinner/spinner.types';
import { applySpinnerArt } from '../../../entities/spinner/spinnerArt';
import { SPRITE_KEYS } from '../../../assets/keys';
import { BAKED_SCALE } from '../../../utils/bake';
import type { Hittable } from '../CarnivalFire';
import {
  BLADE_TURN,
  FULL_BOOST_MS,
  FULL_BOOST_MUL,
  HIT_RADIUS_SCALE,
  HITTABLE_FROM,
  ICON_SPAN,
  RAIL_R,
  SLIDE_MS,
  WOBBLE_MS,
  WOBBLE_SCALE,
} from './rails.data';
import {
  advance,
  easeOut,
  railPoint,
  slide,
  slideOffsetX,
  spinAfterDecay,
  spinAfterHit,
  stateOf,
  type RailPath,
} from './railRules';

const DEPTH_TRACK = 8;
const DEPTH_DISC = 10.5;
/** The three looks of disc, by rail (pinwheel, windmill, fan, cog). */
const KINDS = ['pinwheel', 'windmill', 'fan', 'cog'] as const;

export interface StrikeResult {
  readonly spin: number;
  readonly becameFull: boolean;
}

export class RailSpinner {
  spin = 0;
  /** 0 (away) to 1 (in place). */
  presence = 0;
  x = 0;
  y = 0;
  readonly hit: Hittable;
  private _progress: number;
  private _boostMs = 0;
  private _wobbleMs = 0;
  private _state = SpinnerState.STOPPED;
  private readonly _def: SpinnerDef;
  private readonly _track: Phaser.GameObjects.Image;
  private readonly _glow: Phaser.GameObjects.Image;
  private readonly _blade: Phaser.GameObjects.Image;
  private readonly _icon: Phaser.GameObjects.Image;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _path: RailPath,
    trackKey: string,
    icon: InstrumentIconId,
    readonly seat: number | null,
    index: number,
    private readonly _passS: number,
    private readonly _bounds: { left: number; right: number },
    ref: unknown,
  ) {
    const base =
      SPINNER_DEFS.find((d) => d.type === KINDS[index % KINDS.length]) ?? SPINNER_DEFS[0];
    this._def = { ...(base as SpinnerDef), r: RAIL_R };
    this._progress = index * 0.37;
    const mid =
      _path.kind === 'line'
        ? { x: (_path.a.x + _path.b.x) / 2, y: (_path.a.y + _path.b.y) / 2 }
        : _path.c;
    this._track = _scene.add
      .image(mid.x, mid.y, trackKey)
      .setScale(BAKED_SCALE)
      .setDepth(DEPTH_TRACK)
      .setAlpha(0);
    if (_path.kind === 'line')
      this._track.setRotation(Math.atan2(_path.b.y - _path.a.y, _path.b.x - _path.a.x));
    this._glow = _scene.add.image(0, 0, '__DEFAULT').setScale(BAKED_SCALE).setDepth(DEPTH_DISC);
    this._blade = _scene.add
      .image(0, 0, '__DEFAULT')
      .setScale(BAKED_SCALE)
      .setDepth(DEPTH_DISC + 0.1);
    const key = SPRITE_KEYS.instrumentIcon(icon);
    this._icon = _scene.add.image(0, 0, key).setDepth(DEPTH_DISC + 0.2);
    applySpinnerArt(_scene, this._blade, this._glow, this._def, this._state);
    const p = railPoint(_path, this._progress);
    this.x = p.x;
    this.y = p.y;
    this.hit = {
      id: -8000 - index,
      kind: 'prop',
      x: p.x,
      y: p.y,
      r: RAIL_R * HIT_RADIUS_SCALE,
      ref,
    };
    this._place();
  }

  /** True once in far enough to be struck. */
  get hittable(): boolean {
    return this.presence >= HITTABLE_FROM;
  }

  /** A bolt struck it: the spin rises, the wobble starts. */
  strike(): StrikeResult {
    this.spin = spinAfterHit(this.spin);
    this._wobbleMs = WOBBLE_MS;
    const becameFull =
      stateOf(this.spin) === SpinnerState.FULL && this._state !== SpinnerState.FULL;
    if (becameFull) this._boostMs = FULL_BOOST_MS;
    return { spin: this.spin, becameFull };
  }

  /** Whether it is at full speed now. */
  get full(): boolean {
    return stateOf(this.spin) === SpinnerState.FULL;
  }

  /** One frame: `dtS` world seconds, `dtMs` the same in ms, `pace` the player's pace, `present` false while the rails retreat. */
  update(dtS: number, pace: number, present: boolean): void {
    this.presence = slide(this.presence, dtS * 1000, present, SLIDE_MS);
    this.spin = spinAfterDecay(this.spin, dtS);
    this._boostMs = Math.max(0, this._boostMs - dtS * 1000);
    this._wobbleMs = Math.max(0, this._wobbleMs - dtS * 1000);
    const mul = pace * (this._boostMs > 0 ? FULL_BOOST_MUL : 1);
    this._progress = advance(this._progress, dtS, this._passS, mul);
    const next = stateOf(this.spin);
    if (next !== this._state) {
      this._state = next;
      applySpinnerArt(this._scene, this._blade, this._glow, this._def, next);
    }
    this._blade.rotation += this.spin * BLADE_TURN * dtS;
    const p = railPoint(this._path, this._progress);
    this.x = p.x + slideOffsetX(this.presence, p.x, this._bounds.left, this._bounds.right);
    this.y = p.y;
    this.hit.x = this.x;
    this.hit.y = this.y;
    this._place();
  }

  private _place(): void {
    const on = this.presence > 0.001;
    const wob = this._wobbleMs / WOBBLE_MS;
    const hop = 1 + WOBBLE_SCALE * wob * Math.sin(wob * Math.PI);
    const scale = easeOut(this.presence);
    for (const img of [this._glow, this._blade, this._icon]) {
      img.setPosition(this.x, this.y).setVisible(on).setAlpha(scale);
    }
    this._glow.setScale(BAKED_SCALE * scale);
    this._blade.setScale(BAKED_SCALE * scale);
    const k = Math.max(this._icon.frame.width, this._icon.frame.height, 1);
    this._icon.setScale(((RAIL_R * ICON_SPAN) / k) * hop * scale);
    this._icon.setRotation(0.18 * wob * Math.sin(wob * 18));
    this._track.setAlpha(this.presence);
  }

  destroy(): void {
    this._track.destroy();
    this._glow.destroy();
    this._blade.destroy();
    this._icon.destroy();
  }
}
