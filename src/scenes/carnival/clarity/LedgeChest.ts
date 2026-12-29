/**
 * The golden chest on a shelf high on the fence. A bomb touches it where the bomb is SEEN, up on its arc,
 * so a lob that sails through the shelf knocks it down: it tumbles to the grass, rattles and bursts open.
 * Any other throw makes it shake and jump, and after two of those the next brings it down. It takes no
 * lock and stops no bomb. Once in a place.
 */

import Phaser from 'phaser';

import type { Hittable } from '../controls/fire.types';

import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR, COLOUR_HEX } from '../../../utils/colour';
import { formatCount } from '../../../utils/formatCount';
import { view } from '../../../utils/view';
import { waterSound } from '../../../audio/WaterSound';
import type { Bolt } from '../controls/fire.types';
import { pickLight } from '../moments/MomentFx';
import { activeMoments } from '../moments/momentSeam';
import { momentSound } from '../moments/momentSound';
import { playBottom } from '../playArea';
import { PURSE_ART } from '../purse/purseArt.data';
import type { ScenePieces } from '../sceneHosts';
import { LEDGE as L } from './clarity.data';
import { clear } from './clarityFlag';
import type { Incoming } from './flightWatch';
import { putInWorld, takeFromWorld } from './inWorld';
import { arrowKey, goldChestKey, pipKey, rimKey, SHELF, shelfKey } from './propArt';
import { chestGlow, chestReady, crack, knock, tumble } from './propRules';

const CHEST_ID = -73_012;

type Stage = 'up' | 'fall' | 'rattle' | 'open' | 'gone';
/** Over the creatures once it is open. */
const OPEN_DEPTH = 30;

export class LedgeChest {
  private readonly _shelf: Phaser.GameObjects.Image;
  private readonly _chest: Phaser.GameObjects.Image;
  private readonly _on = new Set<Bolt>();
  private _stage: Stage = 'up';
  private _ms = 0;
  private _shakeMs = 0;
  private _shaken = 0;
  /** Where it stood on the shelf when it was knocked. */
  private _from = 0;
  paid = 0;
  /** The target chest (`?chest=0`: the old one): what the water can aim at and hit, while it stands ready. */
  readonly hit: Hittable;
  private readonly _target = clear('chest');
  private readonly _glow: Phaser.GameObjects.Image | null = null;
  private readonly _arrow: Phaser.GameObjects.Image | null = null;
  private readonly _pips: Phaser.GameObjects.Image[] = [];
  private _hits = 0;
  private _stageOpen = false;

  constructor(
    private readonly _p: () => ScenePieces,
    private readonly _gold: () => number,
  ) {
    const { scene } = _p();
    this._shelf = scene.add.image(0, 0, shelfKey(scene)).setDepth(L.depth);
    this._chest = scene.add
      .image(0, 0, goldChestKey(scene, PURSE_ART.chest1.key, L.gold))
      .setDepth(L.depth + 0.1);
    putInWorld(this._shelf, this._chest);
    for (const o of [this._shelf, this._chest]) o.setAlpha(0);
    scene.tweens.add({ targets: [this._shelf, this._chest], alpha: 1, duration: 260 });
    this.hit = {
      id: CHEST_ID,
      kind: 'prop',
      x: 0,
      y: 0,
      r: 0,
      ref: { hitAt: (x: number, y: number) => this._struck(x, y) },
    };
    if (this._target) {
      this._glow = scene.add
        .image(0, 0, rimKey(scene))
        .setDepth(L.depth - 0.05)
        .setTint(COLOUR.sunnyGold)
        .setBlendMode(Phaser.BlendModes.ADD);
      this._arrow = scene.add.image(0, 0, arrowKey(scene)).setDepth(L.depth + 0.2);
      for (let i = 0; i < L.hits; i++)
        this._pips.push(scene.add.image(0, 0, pipKey(scene)).setDepth(L.depth + 0.2));
      // The glow goes under the chest and shelf (drawn in the order they were put in the world).
      takeFromWorld(this._shelf, this._chest);
      putInWorld(this._glow, this._shelf, this._chest, this._arrow, ...this._pips);
    }
    this._stand();
  }

  /** Something the water can aim at now: only the target chest, only while it stands ready. */
  get inPlay(): boolean {
    return this._target && chestReady(this._stage, this._chest.alpha, this._stageOpen);
  }

  get stage(): Stage {
    return this._stage;
  }
  /** Knocked down: it is not put up again here. */
  get done(): boolean {
    return this._stage !== 'up';
  }

  private get _h(): number {
    return L.chestPx[view.portrait ? 1 : 0] ?? L.chestPx[0];
  }

  /** The middle of the chest on its shelf, px. */
  middle(): { x: number; y: number } {
    const at = this._target
      ? view.portrait
        ? L.open.tall
        : L.open.wide
      : view.portrait
        ? L.at.tall
        : L.at.wide;
    return {
      x: view.left + view.width * at.x,
      y: view.top + view.height * at.y - this._h / 2,
    };
  }

  /** `open`: it may be knocked down now. */
  update(dt: number, coming: readonly Incoming[], open: boolean): void {
    this._ms += dt;
    this._stageOpen = open;
    if (this._stage === 'up') {
      if (open && !this._target) this._touched(coming);
      this._shakeMs = Math.max(0, this._shakeMs - dt);
      this._stand();
    } else if (this._stage !== 'gone') this._prize();
  }

  private _touched(coming: readonly Incoming[]): void {
    const m = this.middle();
    for (const b of this._on) if (!coming.some((c) => c.key === b)) this._on.delete(b);
    for (const c of coming) {
      if (this._on.has(c.key)) continue;
      if (Math.hypot(c.x - m.x, c.drawnY - m.y) > this._h * L.touch) continue;
      this._on.add(c.key);
      const p = this._p();
      p.fx().splash(m.x, m.y, 8, 1);
      waterSound.impact('wood', 0, 0.8);
      if (knock(c.band, this._shaken) === 'fall') return this._knocked();
      this._shaken++;
      this._shakeMs = L.shakeMs;
      momentSound.chestRattle();
      activeMoments()?.fx.stars(m.x, m.y, 3, { speed: 380 });
    }
  }

  private _stand(): void {
    const { x, y } = this.middle();
    const k = this._shakeMs / L.shakeMs;
    const base = this._h / this._chest.height;
    // Now and then it gives a little hop of its own: look at me.
    const beat = (this._ms % 3400) / 420;
    const hop = beat < 1 ? Math.sin(beat * Math.PI) * 5 : 0;
    this._shelf
      .setPosition(x, y + this._h / 2)
      .setScale((BAKED_SCALE * this._h * L.shelf) / SHELF.w);
    this._chest
      .setPosition(
        x + Math.sin(this._shakeMs * 0.06) * 5 * k,
        y - hop - Math.abs(Math.sin(k * 9)) * 12 * k,
      )
      .setScale(base)
      .setRotation(Math.sin(this._shakeMs * 0.045) * 0.16 * k);
    this._cue(x, y, this._chest.y);
  }

  /** The target chest's cue: a gold glow breathing round it, an arrow bobbing over it and a dot for each hit it has taken. */
  private _cue(x: number, y: number, chestY: number): void {
    const [glow, arrow] = [this._glow, this._arrow];
    if (!glow || !arrow) return;
    const on = this._stage === 'up' && this._chest.alpha >= 0.9;
    this.hit.x = x;
    this.hit.y = y;
    this.hit.r = this._h * L.hitShare;
    glow
      .setVisible(on)
      .setPosition(x, y)
      .setScale((BAKED_SCALE * this._h * L.glow) / 200)
      .setAlpha(chestGlow(this._ms, this._hits));
    const bob = Math.abs(Math.sin(this._ms / 260)) * L.arrowBobPx;
    arrow
      .setVisible(on && this._hits < L.hits)
      .setPosition(x, chestY - this._h * 0.75 - bob)
      .setScale(BAKED_SCALE * (L.arrowPx / 40));
    this._pips.forEach((p, i) =>
      p
        .setVisible(on)
        .setPosition(x + (i - (L.hits - 1) / 2) * L.pipPx * 1.5, chestY + this._h * 0.62)
        .setScale(BAKED_SCALE * (L.pipPx / 24))
        .setAlpha(i < this._hits ? 1 : 0.55),
    );
  }

  /** A throw reached the target chest: it jumps, a dot lights, and the last hit cracks it open. */
  private _struck(x: number, y: number): void {
    if (!this.inPlay) return;
    const c = crack(this._hits + 1);
    this._hits = c.hits;
    const p = this._p();
    p.fx().splash(x, y, 8, 1);
    waterSound.impact('wood', 0, 0.8);
    activeMoments()?.fx.stars(x, y, c.open ? 6 : 3, { speed: 380 });
    if (c.open) return this._knocked();
    this._shakeMs = L.hitShakeMs;
    momentSound.chestRattle();
  }

  private _knocked(): void {
    for (const o of [this._glow, this._arrow, ...this._pips]) o?.setVisible(false);
    this._stage = 'fall';
    this._ms = 0;
    this._from = this._chest.y;
    momentSound.squeak(1);
    const m = this.middle();
    activeMoments()?.fx.shock(m.x, m.y, this._h * 1.6, COLOUR.sunnyGold, 320);
  }

  private get _rest(): number {
    return playBottom() - this._h * 0.75;
  }

  private _prize(): void {
    const t = this._ms;
    if (this._stage === 'fall') {
      const f = tumble(t / L.fallMs);
      this._chest.setY(this._from + (this._rest - this._from) * f.down).setRotation(f.turn);
      if (t < L.fallMs) return;
      this._next('rattle');
      momentSound.chestRattle();
    } else if (this._stage === 'rattle') {
      const k = t / L.rattleMs;
      this._chest
        .setRotation(Math.sin(t * 0.09) * 0.13 * k)
        .setScale((this._h / this._chest.height) * (1 + 0.45 * k));
      if (k >= 1) this._open();
    } else {
      const fade = Math.max(0, (t - L.standMs) / L.fadeMs);
      const jolt = 1 + 0.2 * Math.exp(-t / 90) * Math.cos(t / 34);
      const base = (this._h * 1.6) / this._chest.height;
      this._chest.setScale(base * (2 - jolt), base * jolt).setAlpha(Math.max(0, 1 - fade));
      this._shelf.setAlpha(this._chest.alpha);
      if (fade >= 1) this._next('gone');
    }
  }

  private _next(s: Stage): void {
    this._stage = s;
    this._ms = 0;
    for (const o of [this._chest, this._shelf]) o.setVisible(s !== 'gone');
  }

  private _open(): void {
    this._next('open');
    const p = this._p();
    takeFromWorld(this._chest);
    this._chest.setRotation(0).setDepth(OPEN_DEPTH);
    const wide = PURSE_ART.chest3.key;
    if (p.scene.textures.exists(wide)) this._chest.setTexture(goldChestKey(p.scene, wide, L.gold));
    const { x, y } = this._chest;
    this.paid = p.hits().pay(Math.max(100, this._gold() * L.pay), x, y, false);
    const fx = activeMoments()?.fx;
    fx?.shock(x, y, view.width * 0.4, COLOUR.sunnyGold, 480);
    fx?.stars(x, y, pickLight(L.stars), { aim: -Math.PI / 2, fan: 1.7, speed: 980, lifeS: 1.1 });
    p.fx().coins(x, y, pickLight(L.coins), this.paid);
    p.fx().float(x, y - this._h, `+${formatCount(this.paid, 7)}`, COLOUR_HEX.sunnyGold, true);
    momentSound.jackpot();
  }

  destroy(): void {
    const cue = [this._glow, this._arrow, ...this._pips].filter(
      (o): o is Phaser.GameObjects.Image => !!o,
    );
    takeFromWorld(this._shelf, this._chest, ...cue);
    for (const o of cue) o.destroy();
    this._p().scene.tweens?.killTweensOf([this._shelf, this._chest]);
    this._shelf.destroy();
    this._chest.destroy();
  }
}
