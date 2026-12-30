/** The golden pigeon: it looks over the end of the fence with a bell, then hops along the boards. Any splash pays; a full pull that lands on the fence pays double. Nothing is lost if it gets across. */

import type Phaser from 'phaser';

import { COLOUR, COLOUR_HEX } from '../../../utils/colour';
import { formatCount } from '../../../utils/formatCount';
import { view } from '../../../utils/view';
import type { Hittable } from '../controls/fire.types';
import { goldenKey } from '../golden/goldenPictures';
import { hopAt } from '../moments/momentRules';
import { activeMoments } from '../moments/momentSeam';
import { momentSound } from '../moments/momentSound';
import type { ScenePieces } from '../sceneHosts';
import { FENCE_RUN as F } from './clarity.data';
import { onBackLine } from './flightWatch';
import { runnerAt, runnerGone, runnerPay } from './propRules';

const RUNNER_ID = -73_011;
import { runnerKey } from '../cast2/goldenRunner';
export const PIGEON = { key: goldenKey('pigeon'), path: 'sprites/golden/pigeon.webp' };
/** With the creatures, a little under them. */
const DEPTH = 9.6;

export class FenceRunner {
  readonly hit: Hittable;
  private readonly _img: Phaser.GameObjects.Image;
  private readonly _h: number;
  private _ms = 0;
  private _beat = -1;
  private _fall: { ms: number; vx: number; vy: number } | null = null;
  /** What it paid, and whether double (the read-out). */
  paid: { gold: number; double: boolean } | null = null;

  constructor(
    private readonly _p: () => ScenePieces,
    private readonly _gold: number,
    private readonly _lineY: number,
    private readonly _fromLeft: boolean,
  ) {
    this._h = F.heightPx[view.portrait ? 1 : 0] ?? F.heightPx[0];
    this._img = _p()
      .scene.add.image(0, 0, runnerKey(_p().scene, _p().placeId, 'pigeon'))
      .setDepth(DEPTH)
      .setFlipX(!_fromLeft);
    this._img.setScale(this._h / this._img.height);
    this.hit = {
      id: RUNNER_ID,
      kind: 'prop',
      x: 0,
      y: _lineY,
      r: this._h * F.hitShare,
      ref: { hitAt: (x: number, y: number) => this._struck(x, y) },
    };
    this._place();
    momentSound.bells(3, 0.26);
  }

  get inPlay(): boolean {
    return !this._fall && this.hit.x > view.left && this.hit.x < view.right;
  }
  get gone(): boolean {
    return this._fall ? this._fall.ms >= F.fallMs : runnerGone(this._ms);
  }

  update(dt: number): void {
    this._ms += dt;
    if (!this._fall) return this._place();
    const f = this._fall;
    const s = dt / 1000;
    f.ms += dt;
    f.vy += 1900 * s;
    this._img.x += f.vx * s;
    this._img.y += f.vy * s;
    this._img.rotation += 11 * s * Math.sign(f.vx);
    this._img.setAlpha(Math.min(1, (F.fallMs - f.ms) / 200));
  }

  private _place(): void {
    const k = runnerAt(this._ms);
    const x = view.left + view.width * (this._fromLeft ? k : 1 - k);
    const telling = this._ms < F.tellMs;
    const hop = hopAt(this._ms / 1000, F.hopsPerS);
    const beat = Math.floor((this._ms / 1000) * F.hopsPerS);
    if (beat !== this._beat && !telling && this.inPlay) momentSound.patter();
    this._beat = beat;
    // While it looks over it only bobs and cocks its head.
    const lift = telling ? hop.lift * 0.4 : hop.lift;
    const base = this._h / this._img.height;
    this._img
      .setPosition(x, this._lineY - lift * F.hopPx)
      .setScale(base * (2 - hop.squash), base * hop.squash)
      .setRotation(telling ? Math.sin(this._ms / 90) * 0.12 : 0);
    this.hit.x = x;
    this.hit.y = this._lineY;
  }

  private _struck(x: number, y: number): void {
    if (!this.inPlay) return;
    const p = this._p();
    const double = onBackLine(p.fire(), x, y, this._lineY);
    const gold = p.hits().pay(runnerPay(this._gold, double), x, y);
    this.paid = { gold, double };
    const fx = activeMoments()?.fx;
    fx?.shock(x, y, this._h * (double ? 2 : 1.2), COLOUR.sunnyGold, 360);
    fx?.stars(x, y, double ? 9 : 4, { speed: 560 });
    const words = `${double ? 'x2  ' : ''}+${formatCount(gold, 7)}`;
    p.fx().float(x, y - this._h * 0.6, words, COLOUR_HEX.sunnyGold, double);
    momentSound.squeak(double ? 2 : 0);
    if (double) momentSound.bells(5, 0.34);
    this._fall = { ms: 0, vx: this._fromLeft ? 210 : -210, vy: -620 };
  }

  destroy(): void {
    this._img.destroy();
  }
}
