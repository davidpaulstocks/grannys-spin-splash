/**
 * The chest runner, the rare one with a prize: a golden bunny hops across the grass making off with a
 * treasure chest on its head. Each splash stops it with a squeak and shakes coins loose; the last one
 * sends it flying and the chest drops, rattles, and bursts open: JACKPOT!, the gold counting up over it.
 * Nothing is lost if it gets away. A prop the water can reach, moved by the scene's update.
 */

import type Phaser from 'phaser';

import { COLOUR, COLOUR_HEX } from '../../../utils/colour';
import { formatCount } from '../../../utils/formatCount';
import { view } from '../../../utils/view';
import { shadowKey } from './runnerShadow';
import type { Hittable } from '../controls/fire.types';
import { zoomKick } from '../feel/zoomKick';
import { goldenKey } from '../golden/goldenPictures';
import { playBottom } from '../playArea';
import { RollingNumber } from '../purse/RollingNumber';
import { PURSE_ART } from '../purse/purseArt.data';
import type { ScenePieces } from '../sceneHosts';
import type { CallWord } from './CallWord';
import { pickLight, type MomentFx } from './MomentFx';
import { chestGold, countTo, hopAt } from './momentRules';
import { momentSound } from './momentSound';
import { MOMENT_DEPTH, RUNNER as R } from './moments.data';

import { LID_MS, wearLid, wearTurn } from '../../../r3d/props3d/propSeam';
import { runnerKey } from '../cast2/goldenRunner';
export const RUNNER_ID = -73_001;
export const RUNNER_BODY = goldenKey('dust_bunny');
type Img = Phaser.GameObjects.Image;

export class ChestRunner {
  readonly hit: Hittable;
  private readonly _body: Img;
  private readonly _chest: Img;
  private readonly _shade: Img;
  private readonly _dir: 1 | -1;
  private readonly _h: number;
  private readonly _ground: number;
  private readonly _num: RollingNumber;
  private readonly _numBox: Phaser.GameObjects.Container;
  private _ms = 0;
  private _run = 0;
  private _stun = 0;
  private _hits = 0;
  private _beat = -1;
  private _prizeMs = -1;
  private _x = 0;
  private _paid = 0;
  private _stage: 'run' | 'drop' | 'rattle' | 'open' | 'gone' = 'run';
  private _fly = { x: 0, y: 0, vx: 0, vy: 0, rot: 0 };

  constructor(
    private readonly _p: () => ScenePieces,
    private readonly _fx: MomentFx,
    private readonly _word: CallWord,
    private readonly _gold: number,
    fromLeft: boolean,
  ) {
    const scene = _p().scene;
    this._dir = fromLeft ? 1 : -1;
    this._h = R.heightPx[view.portrait ? 1 : 0];
    this._ground = view.top + (playBottom() - view.top) * R.rowShare;
    const d = MOMENT_DEPTH.runner;
    this._shade = scene.add.image(0, this._ground, shadowKey(scene)).setDepth(d - 0.1);
    this._chest = scene.add
      .image(0, 0, PURSE_ART.chest1.key)
      .setDepth(d - 0.05)
      .setOrigin(0.5, 1);
    this._chest.setScale((this._h * R.chestShare) / this._chest.height);
    this._body = scene.add
      .image(0, 0, runnerKey(scene, _p().placeId, 'bunny'))
      .setDepth(d)
      .setOrigin(0.5, 1);
    this._body.setFlipX(!fromLeft);
    this._num = new RollingNumber(scene, 'displayXL', COLOUR_HEX.sunnyGold, COLOUR_HEX.ink);
    this._numBox = scene.add
      .container(0, 0, [this._num.box])
      .setDepth(MOMENT_DEPTH.word)
      .setVisible(false);
    this.hit = {
      id: RUNNER_ID,
      kind: 'prop',
      x: 0,
      y: 0,
      r: this._h * R.hitShare,
      ref: { hitAt: (x: number, y: number) => this._struck(x, y) },
    };
    this._place();
  }

  get gone(): boolean {
    return this._stage === 'gone';
  }

  /** It can still be splashed, and is on the screen. */
  get inPlay(): boolean {
    return this._stage === 'run' && this._x > view.left - 10 && this._x < view.right + 10;
  }

  get stage(): string {
    return `${this._stage}:${this._hits}`;
  }

  /** One frame; `bolt`: the stage is wanted, so a runner still running makes off fast. */
  update(dt: number, bolt = false): void {
    this._ms += dt;
    if (this._stage === 'run') this._runStep(bolt ? dt * R.bolt : dt);
    else if (this._stage !== 'gone') this._prizeStep(dt);
  }

  private _runStep(dt: number): void {
    if (this._stun > 0) this._stun -= dt;
    else this._run += dt;
    this._place();
    if (this._run >= R.crossMs) this._end();
  }

  private _place(): void {
    const margin = this._h;
    const w = view.right - view.left + margin * 2;
    const k = this._run / R.crossMs;
    this._x = this._dir > 0 ? view.left - margin + w * k : view.right + margin - w * k;
    const hop = hopAt(this._run / 1000, R.hopsPerS);
    const beat = Math.floor((this._run / 1000) * R.hopsPerS);
    if (beat !== this._beat) {
      this._beat = beat;
      if (this.inPlay) momentSound.patter();
    }
    const shock = Math.max(0, this._stun / R.stunMs);
    const y = this._ground - hop.lift * R.hopPx;
    const s = this._h / this._body.height;
    const sq = shock > 0 ? 1 - 0.28 * Math.sin(shock * Math.PI * 3) * shock : hop.squash;
    const jig = shock > 0 ? Math.sin(this._ms * 0.09) * 10 * shock : 0;
    this._body
      .setPosition(this._x + jig, y)
      .setScale(s * (2 - sq), s * sq)
      .setRotation(this._dir * 0.07 + Math.sin(this._run / 90) * 0.04);
    // The chest rides a beat behind the head: it bounces up as the bunny comes down.
    const ride = hopAt(this._run / 1000 - 0.05, R.hopsPerS).lift;
    this._chest
      .setPosition(this._x + jig * 0.5, y - this._h * 0.72 * sq - ride * 9 - shock * 26)
      .setRotation(Math.sin(this._run / 120) * 0.09 + shock * 0.25 * Math.sin(this._ms * 0.05));
    this._turn(Math.sin(this._run / 260) + shock * Math.sin(this._ms * 0.05));
    this._shade
      .setPosition(this._x, this._ground)
      .setDisplaySize(this._h * (1.05 - 0.3 * hop.lift), this._h * 0.24)
      .setAlpha(0.34 - 0.14 * hop.lift);
    this.hit.x = this._x;
    this.hit.y = y - this._h * 0.75;
  }

  /** The chest turned a little each way as it is carried off (a model's print; the painting stays as it is). */
  private _turn(k: number): void {
    wearTurn(this._chest, PURSE_ART.chest1.key, 'chest', k);
  }

  /** Its lid `k` of the way up. */
  private _lift(k: number): void {
    const { key } = PURSE_ART.chest3;
    if (this._chest.scene.textures.exists(key)) wearLid(this._chest, key, k);
  }

  private _struck(x: number, y: number): void {
    if (!this.inPlay) return;
    const p = this._p();
    this._hits++;
    this._fx.drops(x, y, 8, { speed: 560 });
    this._fx.shock(this._x, this.hit.y, this._h * 1.1, COLOUR.sunnyGold, 320);
    momentSound.squeak(this._hits - 1);
    const got = p.hits().pay(chestGold(this._gold, R.hitPay), x, y);
    p.fx().float(x, y - 50, `+${formatCount(got, 7)}`, COLOUR_HEX.sunnyGold);
    this._stun = R.stunMs;
    if (this._hits < R.hits[view.portrait ? 1 : 0]) return;
    this._fly = {
      x: this._body.x,
      y: this._body.y,
      vx: this._dir * 520,
      vy: -980,
      rot: 0,
    };
    this._fx.stars(this._x, this.hit.y, 6, { speed: 620 });
    this._stage = 'drop';
    this._prizeMs = 0;
    p.state.slowMs = Math.max(p.state.slowMs, 120);
  }

  private _prizeStep(dt: number): void {
    this._prizeMs += dt;
    const s = dt / 1000;
    // The bunny sails off, turning head over heels.
    const f = this._fly;
    f.vy += 1700 * s;
    f.x += f.vx * s;
    f.y += f.vy * s;
    f.rot += this._dir * 9 * s;
    this._body
      .setPosition(f.x, f.y)
      .setRotation(f.rot)
      .setVisible(f.y < view.bottom + 200);
    const t = this._prizeMs;
    const rest = this._ground + 6;
    if (this._stage === 'drop') {
      const k = Math.min(1, t / R.dropMs);
      const from = this._chest.y;
      this._chest.setY(from + (rest - from) * k * k).setRotation(this._chest.rotation * 0.85);
      if (k < 1) return;
      this._stage = 'rattle';
      this._prizeMs = 0;
      this._fx.shock(this._x, rest, 120, COLOUR.cloud, 260);
      momentSound.chestRattle();
    } else if (this._stage === 'rattle') {
      const k = Math.min(1, t / R.rattleMs);
      const base = (this._h * R.chestShare) / this._chest.height;
      this._turn(Math.sin(t * 0.045) * k);
      this._chest
        .setRotation(Math.sin(t * 0.09) * 0.13 * k)
        .setScale(base * (1 + 0.35 * k), base * (1 + 0.35 * k + 0.08 * Math.sin(t * 0.06)));
      if (k >= 1) this._open(rest);
    } else this._openStep(t);
  }

  private _open(rest: number): void {
    this._stage = 'open';
    this._prizeMs = 0;
    const p = this._p();
    this._lift(0);
    const cy = rest - this._h * 0.6;
    // Kept on the screen whole, whichever edge it was dropped at.
    this._x = Math.max(view.left + R.keepPx, Math.min(view.right - R.keepPx, this._x));
    // Over whatever crowd it fell into, so the prize is seen.
    this._chest
      .setX(this._x)
      .setRotation(0)
      .setDepth(MOMENT_DEPTH.word - 0.1);
    this._shade.setX(this._x);
    const wide = view.right - view.left;
    this._fx.shock(this._x, cy, wide * 0.6, COLOUR.sunnyGold, 520);
    this._fx.shock(this._x, cy, wide * 0.36, COLOUR.cloud, 360, 60);
    this._fx.rays(this._x, cy, this._h * 5, R.standMs, MOMENT_DEPTH.word - 0.2);
    const up = { aim: -Math.PI / 2, fan: 1.7, speed: 1150, lifeS: 1.2 };
    this._fx.stars(this._x, cy, pickLight(R.stars), up);
    const fx = p.fx();
    fx.confetti(this._x, cy, 26);
    fx.kick(true);
    this._paid = p.hits().pay(chestGold(this._gold, R.chestPay), this._x, cy, false);
    fx.coins(this._x, cy, pickLight(R.coins), this._paid);
    p.state.slowMs = Math.max(p.state.slowMs, 160);
    zoomKick(p.scene, this._x, cy, { zoom: 0.06, lean: 0.14, inMs: 80, outMs: 360 });
    momentSound.jackpot();
    // A villain on the stage keeps the middle: the gold still counts up over the chest.
    if (!p.boss())
      this._word.show('JACKPOT!', this._x, cy - this._h * 0.75, 1.5, ['#FFC93C', '#FF8A3D']);
  }

  private _openStep(t: number): void {
    const base = (this._h * R.chestShare * 1.45) / this._chest.height;
    const jolt = 1 + 0.22 * Math.exp(-t / 90) * Math.cos(t / 34);
    this._chest.setScale(base * (2 - jolt), base * jolt);
    this._lift(t / LID_MS);
    const n = countTo(this._paid, t / (R.standMs * 0.6));
    this._num.set(`+${formatCount(n, 7)}`);
    this._num.box.setX(-this._num.width / 2);
    this._num.update(16);
    const fade = Math.max(0, (t - R.standMs) / R.fadeMs);
    const half = this._num.width / 2 + 10;
    this._numBox
      .setVisible(true)
      .setPosition(
        Math.max(view.left + half, Math.min(view.right - half, this._x)),
        this._chest.y + 34,
      )
      .setAlpha(1 - fade);
    this._chest.setAlpha(1 - fade);
    this._shade.setAlpha(0.34 * (1 - fade));
    if (fade >= 1) this._end();
  }

  private _end(): void {
    this._stage = 'gone';
    for (const o of [this._body, this._chest, this._shade, this._numBox]) o.setVisible(false);
  }

  destroy(): void {
    for (const o of [this._body, this._chest, this._shade]) o.destroy();
    this._num.destroy();
    this._numBox.destroy();
  }
}
