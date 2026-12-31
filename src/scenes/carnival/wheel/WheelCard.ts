/**
 * The wheel as the end-of-place card (the wheel arm's replacement of the painted `JourneyCard`; the same
 * surface the win moment reads). Eight world pictures in frames on a turning rim, a bus for a pointer,
 * pegs that tick in the band's key; it spins, lands with the winner swelling (a golden one bursts),
 * then the card becomes a paper map: the bus swoops from the world just freed to the one landed on,
 * a dotted trail behind it, the camera pulled back for a far hop and zoomed onto the destination.
 * Every shape is baked; painted pictures replace the baked ones where they are in.
 */

import Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { saveManager } from '../../../systems/SaveManager';
import type { WheelNext } from '../../../types/save';
import { doneIds, mapIndexOf } from './stage';
import { WHEEL_PICTURES, WHEEL_TIME, WHEEL_LOOK, type WheelTimes } from './wheel.data';
import {
  bakeFrame,
  bakeGlow,
  bakeHub,
  bakePeg,
  bakePointer,
  bakeRim,
  bakeWedges,
  painted,
  pictureOr,
} from './wheelArt';
import { squareThumb } from './WheelBoard';
import { WheelFlight } from './WheelFlight';
import { angleAt, landSwell, pegsPassed, phaseAt, pointerFlick, tileOf } from './wheelFrame';
import type { Rect } from '../win/winLayout';
import { diveFade, diveScale } from '../win/winRules';

/** What the moment gives the card to sound and show. */
export interface WheelHooks {
  /** A peg went by: the running count (a note of the band's scale per tick). */
  tick(count: number): void;
  /** The wheel has landed on the winner (gold: a golden segment). */
  land(gold: boolean): void;
  /** The flight over the map begins (a whoosh of `ms`); the uplifted wheel only. */
  fly?(ms: number): void;
}

/** The card's per-frame input (the moment's frame, as the painted card takes it). */
export interface CardFrame {
  readonly cardIn: number;
  readonly dive: number;
  readonly tMs: number;
}

export class WheelCard {
  readonly ready = true;
  fade = 1;
  readonly bus = null;
  private readonly _box: Phaser.GameObjects.Container;
  private readonly _wheel: Phaser.GameObjects.Container;
  private readonly _seg: Phaser.GameObjects.Container[] = [];
  private readonly _glow: Phaser.GameObjects.Image;
  private readonly _burst: Phaser.GameObjects.Image;
  private readonly _pointer: Phaser.GameObjects.Image;
  private readonly _flight: WheelFlight;
  private readonly _winner: number;
  private readonly _n: number;
  private readonly _times: WheelTimes;
  private _pegs = 0;
  private _landed = false;
  /** The wheel's time zero (ms on the moment's clock). */
  private readonly _t0: number;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _rect: Rect,
    depth: number,
    private readonly _choice: WheelNext,
    fromId: string,
    t0: number,
    private readonly _hooks: WheelHooks,
    times: WheelTimes = WHEEL_TIME,
  ) {
    this._times = times;
    this._t0 = t0;
    const d = Math.min(_rect.w, _rect.h * 1.1);
    this._n = _choice.ring.length;
    this._winner = Math.max(
      0,
      _choice.ring.findIndex((s) => s.id === _choice.id),
    );
    this._box = _scene.add.container(_rect.x, _rect.y).setDepth(depth).setVisible(false);
    const R = d / 2;
    this._wheel = _scene.add.container(0, 0);
    // The glow behind, the turning disc (wedges, pictures, pegs), then the fixed rim, hub, pointer.
    this._glow = _scene.add.image(
      0,
      0,
      pictureOr(_scene, 'glow', () => bakeGlow(_scene, R * 1.2)),
    );
    this._glow.setDisplaySize(d * 1.5, d * 1.5).setAlpha(0);
    this._box.add(this._glow);
    this._box.add(this._wheel);
    this._wheel.add(
      _scene.add.image(0, 0, bakeWedges(_scene, this._n, R * 0.86)).setScale(BAKED_SCALE),
    );
    const seg = (Math.PI * 2) / this._n;
    const side = d * 0.2 * Math.min(1.15, 8 / this._n);
    const ringR = R * 0.58;
    _choice.ring.forEach((s, i) => {
      const cont = _scene.add.container(Math.sin(i * seg) * ringR, -Math.cos(i * seg) * ringR);
      cont.setRotation(i * seg);
      const pic = squareThumb(_scene, s.id, side);
      if (pic) cont.add(pic);
      const frameName = s.gold ? 'segGold' : 'segFrame';
      const frame = _scene.add.image(
        0,
        0,
        pictureOr(_scene, frameName, () => bakeFrame(_scene, side, s.gold)),
      );
      if (painted(_scene, frameName)) frame.setDisplaySize(side / 0.74, side / 0.74);
      else frame.setScale(BAKED_SCALE);
      cont.add(frame);
      this._seg.push(cont);
      this._wheel.add(cont);
    });
    const pegR = R * WHEEL_LOOK.pegR;
    for (let i = 0; i < this._n; i++) {
      const a = i * seg + seg / 2;
      const peg = _scene.add.image(
        Math.sin(a) * R * 0.9,
        -Math.cos(a) * R * 0.9,
        pictureOr(_scene, 'peg', () => bakePeg(_scene, pegR)),
      );
      if (painted(_scene, 'peg')) peg.setDisplaySize(pegR * 2.4, pegR * 2.4);
      else peg.setScale(BAKED_SCALE);
      this._wheel.add(peg);
    }
    const rim = _scene.add.image(
      0,
      0,
      pictureOr(_scene, 'rim', () => bakeRim(_scene, R)),
    );
    if (painted(_scene, 'rim')) rim.setDisplaySize(d, d);
    else rim.setScale(BAKED_SCALE);
    const hub = _scene.add.image(
      0,
      0,
      pictureOr(_scene, 'hub', () => bakeHub(_scene, R * WHEEL_LOOK.hubR)),
    );
    if (painted(_scene, 'hub'))
      hub.setDisplaySize(R * WHEEL_LOOK.hubR * 2.2, R * WHEEL_LOOK.hubR * 2.2);
    else hub.setScale(BAKED_SCALE);
    const ph = R * WHEEL_LOOK.pointerLen;
    this._pointer = _scene.add.image(
      0,
      -R + ph * 0.1,
      pictureOr(_scene, 'pointer', () => bakePointer(_scene, ph)),
    );
    if (painted(_scene, 'pointer')) this._pointer.setDisplaySize(ph, ph).setRotation(Math.PI);
    else this._pointer.setScale(BAKED_SCALE);
    this._pointer.setOrigin(0.5, 0.2);
    this._burst = _scene.add.image(
      0,
      0,
      pictureOr(_scene, 'burst', () => bakeGlow(_scene, R * 1.2)),
    );
    this._burst.setDisplaySize(d * 1.35, d * 1.35).setAlpha(0);
    this._box.add([rim, hub, this._burst, this._pointer]);
    // The map: the paper board, a dotted trail and the bus.
    const done = doneIds(saveManager.load());
    done.add(fromId);
    this._flight = new WheelFlight(
      _scene,
      done,
      _choice.id,
      tileOf(Math.max(0, mapIndexOf(fromId))),
      tileOf(Math.max(0, mapIndexOf(_choice.id))),
      Math.min(_rect.w, _rect.h * 1.1),
      { x: _rect.x, y: _rect.y },
    );
    this._box.add(this._flight.root);
  }

  /** The wheel's beat time for the moment's clock `tMs`. */
  private _wt(tMs: number): number {
    return tMs - this._t0;
  }

  /** Per frame; `to` and `baseY` are the painted card's flight targets (unused: the map ends on the destination). */
  update(p: CardFrame, _to: { x: number; y: number }, baseY: number = this._rect.y): void {
    const seg = (Math.PI * 2) / this._n;
    const wt = this._wt(p.tMs);
    const { phase, k } = phaseAt(Math.max(0, wt), this._times);
    const ended = p.dive > 0;
    const angle =
      ended || wt >= this._times.idleMs + this._times.spinMs
        ? angleAt(1e9, this._n, this._winner, this._times)
        : angleAt(Math.max(0, wt), this._n, this._winner, this._times);
    this._wheel.setRotation(angle);
    const pegs = pegsPassed(angle, this._n);
    if (phase === 'spin' && pegs > this._pegs) this._hooks.tick(pegs);
    this._pegs = Math.max(this._pegs, pegs);
    this._pointer.setRotation(
      (painted(this._scene, 'pointer') ? Math.PI : 0) +
        (phase === 'spin' ? pointerFlick(angle, this._n) * -0.35 : 0),
    );
    if ((phase === 'land' || phase === 'fly') && !this._landed) {
      this._landed = true;
      this._hooks.land(this._choice.gold);
    }
    // The near miss: the golden segment the pointer just missed shudders as the wheel comes to rest.
    const miss = this._seg[(this._winner + 1) % this._n];
    const missGold = !this._choice.gold && !!this._choice.ring[(this._winner + 1) % this._n]?.gold;
    if (missGold && miss)
      miss.setRotation(
        ((this._winner + 1) % this._n) * seg +
          (phase === 'land' ? Math.sin(k * 40) * 0.12 * (1 - k) : 0),
      );
    const win = this._seg[this._winner];
    const swell = phase === 'land' ? landSwell(k) : phase === 'fly' ? 1 : 1;
    win?.setScale(this._landed ? swell : 1);
    this._glow.setAlpha(this._landed && phase !== 'fly' ? 0.9 * Math.min(1, k + 0.2) : 0);
    this._burst.setAlpha(this._choice.gold && phase === 'land' ? 1 - k : 0).setScale(1 + k * 0.5);
    // The wheel gives way to the map in the first part of the flight.
    const toMap = phase === 'fly' ? Math.min(1, k / 0.18) : 0;
    this._wheel.setAlpha(1 - toMap);
    this._glow.setAlpha(this._glow.alpha * (1 - toMap));
    this._pointer.setAlpha(1 - toMap);
    this._flight.root.setVisible(toMap > 0 && !ended);
    if (phase === 'fly') this._flight.update(k, toMap);
    const scale = diveScale(p.dive, 1.12);
    const fade = 1 - diveFade(p.dive);
    this._box
      .setVisible(true)
      .setScale(scale)
      .setPosition(this._rect.x, baseY - (1 - p.cardIn) * 520)
      .setRotation((1 - p.cardIn) * -0.06)
      .setAlpha(
        Math.min(1, p.cardIn * 2) *
          this.fade *
          (this._landed && !ended ? 1 : Math.max(fade, 0.0001)),
      );
  }

  get box(): Phaser.GameObjects.Container {
    return this._box;
  }

  get spots(): {
    from: { x: number; y: number };
    to: { x: number; y: number };
    villain: { x: number; y: number };
    lit: { x: number; y: number }[];
    h: number;
  } {
    const o = { x: 0, y: 0 };
    return { from: o, to: o, villain: o, lit: [], h: this._rect.h };
  }

  hide(): void {
    this._box.setVisible(false);
  }

  destroy(): void {
    this._flight.destroy();
    this._box.destroy();
  }
}

/** The ids the wheel's ring shows (so their pictures can be asked for). */
export const ringIds = (c: WheelNext): string[] => c.ring.map((s) => s.id);

/** The picture key of a wheel part (for tests). */
export const wheelKey = (name: keyof typeof WHEEL_PICTURES): string => WHEEL_PICTURES[name].key;
