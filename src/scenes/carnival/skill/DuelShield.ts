/**
 * The one shield of the duel (package D3): the blue one with the gold star, held on the line of fire. A
 * throw that meets it clangs, throws its water back (`block/`) and leaves a crack that stays: one, two,
 * then it bursts. His own thing sent back knocks it out of his hands and it lies on the floor beside him.
 * Either way it is back when he has shaken it off. It never touches his health or his hurt pose. The rules
 * are the duel's (`fight.state.shield`); this only shows them and stops the bombs.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import { blockShow } from '../block/BlockShow';
import { shiverAt } from '../block/blockRules';
import { shieldKnocked } from '../charge/shieldKnock';
import type { DuelEvent, DuelHost, DuelPart } from '../duel/duel.types';
import { SHIELD_HITS } from '../duel/duel.data';
import { playShieldClang } from '../duel/returnAudio';
import type { DuelFight } from '../duel/DuelFight';
import { playBottom } from '../playArea';
import {
  DUEL_SHIELD as D,
  bobAt,
  holdAnchor,
  holdX,
  isDiving,
  lieAt,
  newThrow,
  raiseAt,
  shardAt,
  shieldStops,
  tossAt,
  type ShieldPose,
} from './duelShieldRules';
import { prepareGuardArt } from './guardArt';
import { lineXAt, type PlateAnchor } from './guardPlate';
import { SHIELD_HH, SHIELD_HW } from './shieldArt';
import { SHIELD_WEAR, prepareShieldWear, shardKey } from './shieldCracks';
import { shieldLive, type LiveShield } from './shieldLive';
import { ShieldRicochet, type BombLook } from './ShieldRicochet';
import type { Plate } from './shieldRules';
import { SHIELD } from './skill.data';
import { winHost, type WinHost } from '../win/winHost';

/** In his hands, over him; on the floor, under him. */
const DEPTH = { held: 13, pieces: 14, floor: 9 } as const;
const FLASH_MS = 150;
const FLASH_ALPHA = 0.85;

export class DuelShield implements DuelPart, LiveShield {
  private readonly _img: Phaser.GameObjects.Image;
  private readonly _shine: Phaser.GameObjects.Image;
  private readonly _shards: Phaser.GameObjects.Image[];
  private readonly _ricochet: ShieldRicochet;
  private readonly _stage: WinHost;
  /** In his hands, off (flying or lying on the floor), or nowhere. */
  private _mode: 'held' | 'off' | 'none' = 'none';
  /** Seconds in this mode, and altogether. */
  private _in = 0;
  private _t = 0;
  private _x: number | null = null;
  private _anchor: PlateAnchor | null = null;
  private _plate: Plate | null = null;
  private _from = { x: 0, y: 0 };
  private _lies: { x: number; y: number; side: number } | null = null;
  /** 0 before him, 1 held aside. */
  private _away = 0;
  private _blockMs = Infinity;
  private _hitS = -Infinity;
  private _burst: { t: number; x: number; y: number; k: number } | null = null;

  constructor(
    private readonly _d: DuelHost,
    private readonly _fight: DuelFight,
  ) {
    const { scene } = _d.h;
    prepareGuardArt(scene);
    prepareShieldWear(scene);
    blockShow(scene);
    const img = (key: string, depth: number): Phaser.GameObjects.Image =>
      scene.add.image(0, 0, key).setDepth(depth).setVisible(false);
    this._img = img(SHIELD_WEAR[0], DEPTH.held);
    this._shine = img(SHIELD_WEAR[0], DEPTH.held).setTintFill(0xffffff);
    this._shards = Array.from({ length: D.shards.count }, (_, i) => img(shardKey(i), DEPTH.pieces));
    this._ricochet = new ShieldRicochet(scene);
    this._stage = winHost(scene);
    shieldLive.now = this;
  }

  plate(): Plate | null {
    return this._plate;
  }

  on(e: DuelEvent): void {
    if (e.type === 'over') this._putAway();
    else if (e.type === 'cancel') {
      this._lies = null;
      this._mode = 'none';
    }
    if (e.type !== 'shield') return;
    if (e.change === 'up') this._raise();
    else if (e.change === 'broken') this._break();
    else if (e.change === 'knocked') this._knockOff();
  }

  update(dt: number): void {
    this._t += dt;
    this._in += dt;
    this._blockMs += dt * 1000;
    this._ricochet.update(dt);
    this._drawShards(dt);
    const { boss } = this._d;
    const s = this._fight.state;
    const on = boss.state === 'fight' && !boss.dmg.quiet;
    // The fight's first shield, and a fresh one after a retry, come up by themselves.
    if (on && s.shield.up && this._mode !== 'held') this._raise();
    this._follow(dt);
    const lying = this._mode === 'off';
    const a = this._anchor;
    this._plate = null;
    this._img.setVisible(on && this._mode !== 'none' && !!a);
    this._shine.setVisible(false);
    if (!on || !a || this._mode === 'none') return;
    if (lying) {
      if (this._lies) this._place(tossAt(this._in / D.toss.s, this._from, this._lies), a);
      return;
    }
    const { target } = boss;
    if (isDiving(target.image, target, target.size)) this._img.setVisible(false);
    else this._hold(dt, a);
  }

  /** A throw is stopped at (x, y): the clang, the water back, the crack; the bomb goes off stage along `out`. */
  deflect(
    x: number,
    y: number,
    out: { dx: number; dy: number; flyS: number },
    look: BombLook,
  ): void {
    this._ricochet.launch(look, x, y, out.dx, out.dy, out.flyS);
    if (!newThrow(this._t - this._hitS)) return;
    this._hitS = this._t;
    this._blockMs = 0;
    const { _img: i, _anchor: a } = this;
    const [px, py, hh] = [i.x, i.y, a?.hh ?? SHIELD_HH];
    // The outline goes with the shield while he has it, and stays where it broke.
    const on = (): { x: number; y: number; hh: number } =>
      this._mode === 'held' ? { x: i.x, y: i.y, hh } : { x: px, y: py, hh };
    const last = this._fight.state.shield.cracks + 1 >= SHIELD_HITS;
    const sound = (): boolean => playShieldClang(x, last);
    blockShow(this._d.h.scene).play({ x, y, dx: out.dx, dy: out.dy, on, sound });
    this._fight.hitShield();
  }

  /** Where he would hold it this frame. */
  private _follow(dt: number): void {
    const { target } = this._d.boss;
    const w = this._d.boss.weakNow();
    const f = target.image.frame;
    const aspect = f.height / Math.max(1, f.width, f.height);
    const body = { x: target.x, y: target.y, size: target.size, aspect };
    const a = holdAnchor(body, w, Math.min(playBottom(), this._stage.rigTop() ?? Infinity));
    // The launcher's top sways with the aim: its height is eased, so the shield does not jump with it.
    const y0 = this._anchor?.y;
    const y = y0 === undefined ? a.y : y0 + (a.y - y0) * Math.min(1, D.followPerS * dt);
    this._anchor = { ...a, y };
    const lineX = lineXAt(this._d.h.aimPoint(), w, y);
    this._x = holdX(this._x, lineX, target.x, target.size, dt);
  }

  private _hold(dt: number, a: PlateAnchor): void {
    const s = this._fight.state;
    const stops = shieldStops(s, shieldKnocked(), this._fight.plan.anyHitReturns);
    const step = D.asidePerS * dt;
    this._away = Math.min(1, Math.max(0, this._away + (stops ? -step : step)));
    const at = { x: this._x ?? a.x, y: a.y + bobAt(this._t) };
    const k = this._in / D.raiseS;
    if (k >= 1) this._lies = null;
    const p = raiseAt(k, at, this._lies);
    const side = this._d.boss.target.x < view.centreX ? 1 : -1;
    const e = this._away * (2 - this._away);
    const dent = Math.sin(Math.max(0, 1 - this._blockMs / FLASH_MS) * Math.PI) * SHIELD.dent;
    this._img.setTexture(SHIELD_WEAR[s.shield.cracks] ?? SHIELD_WEAR[2]);
    this._place(
      {
        x: p.x + side * e * D.aside.x * a.hw + shiverAt(this._blockMs),
        y: p.y + e * D.aside.y * a.hh,
        rot: p.rot + side * e * D.aside.rot,
        sx: p.sx * (1 + dent),
        sy: p.sy * (1 - dent),
      },
      a,
    );
    this._flash();
    if (stops && k >= 1) this._plate = { x: at.x, y: at.y, r: a.hw, ry: a.hh };
  }

  private _place(p: ShieldPose, a: PlateAnchor): void {
    this._img
      .setPosition(p.x, p.y)
      .setRotation(p.rot)
      .setScale((BAKED_SCALE * a.hw * p.sx) / SHIELD_HW, (BAKED_SCALE * a.hh * p.sy) / SHIELD_HH);
  }

  private _flash(): void {
    const f = 1 - this._blockMs / FLASH_MS;
    if (f <= 0) return;
    const i = this._img;
    this._shine
      .setTexture(i.texture.key)
      .setVisible(true)
      .setPosition(i.x, i.y)
      .setRotation(i.rotation)
      .setScale(i.scaleX, i.scaleY)
      .setAlpha(f * FLASH_ALPHA);
  }

  private _raise(): void {
    if (this._mode !== 'off') this._lies = null;
    this._mode = 'held';
    this._in = 0;
    this._away = 0;
    this._blockMs = Infinity;
    this._img.setDepth(DEPTH.held);
  }

  /** The third hit: it bursts where he holds it. */
  private _break(): void {
    this._plate = null;
    this._mode = 'none';
    this._lies = null;
    const i = this._img;
    const k = (this._anchor?.hw ?? SHIELD_HW) / SHIELD_HW;
    this._burst = { t: 0, x: i.x, y: i.y, k };
    this._d.h.fx.ring(i.x, i.y, 1.8, COLOUR.cloud);
  }

  /** His own thing hit him: it spins out of his hands and lies on the floor for the round. */
  private _knockOff(): void {
    this._plate = null;
    const { target } = this._d.boss;
    if (!this._anchor || this._mode !== 'held') return;
    this._from = { x: this._img.x, y: this._img.y };
    const rigX = this._d.h.aimPoint().x;
    const stage = { left: view.left, right: view.right, floorY: playBottom(), rigX };
    this._lies = lieAt(target.x, target.size, this._anchor, stage);
    this._mode = 'off';
    this._in = 0;
    this._img.setDepth(DEPTH.floor);
  }

  private _drawShards(dt: number): void {
    const b = this._burst;
    if (!b) return;
    b.t += dt;
    this._shards.forEach((img, i) => {
      const s = shardAt(i, this._shards.length, b.t);
      img
        .setVisible(s.alpha > 0)
        .setPosition(b.x + s.dx, b.y + s.dy)
        .setRotation(s.rot)
        .setAlpha(s.alpha)
        .setScale(BAKED_SCALE * b.k);
    });
    if (b.t >= D.shards.s) this._burst = null;
  }

  private _putAway(): void {
    this._mode = 'none';
    this._plate = null;
    this._lies = null;
    this._img.setVisible(false);
    this._shine.setVisible(false);
  }

  destroy(): void {
    if (shieldLive.now === this) shieldLive.now = null;
    for (const i of [this._img, this._shine, ...this._shards]) i.destroy();
    this._ricochet.destroy();
  }
}
