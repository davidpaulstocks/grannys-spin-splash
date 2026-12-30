/** A place's weather: leaves, snow, rain, confetti, bubbles, embers, dust and the like. One pooled draw of its own (never the splash pool), every bit behind the play plane, none big enough to read as a target. */

import type { Scene } from 'three';

import { seenAt, type Stage } from '../../../diorama/dioramaRules';
import { atSeen } from '../lifePlace';
import { Sparks } from '../Sparks';
import { ENV_BITS, LOW_SHARE, WEATHER, type WeatherRow } from './env.data';
import { bitsDue } from './envRules';

const rand = Math.random;
const between = (r: readonly [number, number]): number => r[0] + rand() * (r[1] - r[0]);

export class Weather {
  private readonly _sparks: Sparks;
  private readonly _row: WeatherRow;
  private _carry = 0;

  constructor(
    private readonly _scene: Scene,
    place: string,
    private readonly _low: boolean,
  ) {
    const row = WEATHER[place];
    if (!row) throw new Error(`no weather for ${place}`);
    this._row = row;
    this._sparks = new Sparks(this._low ? Math.round(ENV_BITS * LOW_SHARE) : ENV_BITS, 0);
    _scene.add(this._sparks.points);
  }

  /** Shown or not (a lower tier hides it and stops its steps). */
  show(on: boolean): void {
    this._sparks.points.visible = on;
  }

  /** Once a frame. */
  step(s: Stage, dt: number, px: number): void {
    this._sparks.setView(px, s.d);
    const { n, carry } = bitsDue(this._row, dt, this._carry, this._low);
    this._carry = carry;
    for (let i = 0; i < n; i++) this._spawn(s);
    this._sparks.step(dt, null);
  }

  private _spawn(s: Stage): void {
    const R = this._row;
    const zs = between(R.z);
    const k = seenAt(zs);
    const rgb = R.rgb[Math.floor(rand() * R.rgb.length)] ?? 0xffffff;
    const size = between(R.size);
    const common = { z: zs * s.d, rgb, s0: size, shape: R.shape, sway: R.sway, amax: R.alpha };
    const speed = between(R.speed) / k;
    if (R.kind === 'fall') {
      const top = atSeen(s, 0, 1.08, zs).y;
      const x = (rand() * 2.5 - 1.25) * (s.width / 2 / k);
      this._sparks.emit({ ...common, x, y: top, vx: R.wind / k, vy: -speed, floor: s.floorY, life: (top - s.floorY) / speed + 0.2 });
    } else if (R.kind === 'rise') {
      const x = (rand() * 2.2 - 1.1) * (s.width / 2 / k);
      this._sparks.emit({ ...common, x, y: s.floorY + rand() * s.height * 0.15, vx: R.wind / k, vy: speed, life: R.lifeS });
    } else {
      const from = atSeen(s, -1.15, rand() * 1.5 - 0.3, zs);
      this._sparks.emit({ ...common, x: from.x, y: from.y, vx: speed, vy: (rand() - 0.5) * speed * 0.05, life: R.lifeS });
    }
  }

  get live(): number {
    return this._sparks.live;
  }

  destroy(): void {
    this._scene.remove(this._sparks.points);
    this._sparks.destroy();
  }
}
