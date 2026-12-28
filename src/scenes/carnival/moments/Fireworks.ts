/** Splash fireworks in the sky behind the stage: a shock ring, a burst of drops or stars and a bell, one after another at places across the top (from the villain's fall to the cage, and over the freed singer). */

import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import { playBottom } from '../playArea';
import { pickLight, type MomentFx } from './MomentFx';
import { momentSound } from './momentSound';
import { FIREWORKS as F, MOMENT_DEPTH } from './moments.data';

const TINTS = [
  COLOUR.sunnyGold,
  COLOUR.grannyPink,
  COLOUR.waterBlue,
  COLOUR.mintGreen,
  COLOUR.heatOrange,
];

export class Fireworks {
  private _left = 0;
  private _wait = 0;
  private _gap = 0;
  private _n = 0;
  private _depth: number = MOMENT_DEPTH.sky;

  constructor(private readonly _fx: MomentFx) {}

  get left(): number {
    return this._left;
  }

  /** `count` of them, `gapMs` apart, drawn at `depth`. */
  start(count: number, gapMs: number, depth: number = MOMENT_DEPTH.sky): void {
    this._left = count;
    this._gap = gapMs;
    this._wait = 0;
    this._depth = depth;
  }

  stop(): void {
    this._left = 0;
  }

  update(dtMs: number): void {
    if (this._left <= 0) return;
    this._wait -= dtMs;
    if (this._wait > 0) return;
    this._wait = this._gap;
    this._left--;
    const n = this._n++;
    // Left, right, middle by turns, never where the last one bloomed.
    const lane = [0.2, 0.8, 0.5, 0.32, 0.68][n % 5] ?? 0.5;
    const x = view.left + view.width * (lane + (Math.random() - 0.5) * 0.12);
    const h = playBottom() - view.top;
    const y = view.top + h * (0.24 + 0.34 * Math.random());
    const tint = TINTS[n % TINTS.length] ?? COLOUR.sunnyGold;
    const inner = TINTS[(n + 2) % TINTS.length] ?? COLOUR.cloud;
    const r = view.width * F.radiusShare[view.portrait ? 1 : 0] * (0.8 + Math.random() * 0.4);
    this._fx.bloom(x, y, r, tint, inner, this._depth);
    this._fx.stars(x, y, pickLight(F.bits), {
      speed: r * 3.4,
      gravity: 420,
      size: 0.6,
      lifeS: 1,
      depth: this._depth,
    });
    momentSound.firework(Math.random());
  }
}
