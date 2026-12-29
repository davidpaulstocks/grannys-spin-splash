/** What the bolts in the air are doing, read once a frame for every feature that follows a throw: who is on the way, who has just come down. Reads only. */

import { BOLT_OVERSHOOT, BOLT_RADIUS, BOLT_SPEED } from '../carnival.data';
import type { CarnivalFire } from '../CarnivalFire';
import type { Bolt } from '../controls/fire.types';
import { depthFire, type DepthFlight } from '../depthfire/DepthFire';
import { BACK_FROM, type ArcBand } from '../depthfire/depthfire.data';
import { depthAt } from '../depthfire/depthFireRules';
import { FENCE_RUN } from './clarity.data';

export interface Incoming {
  readonly key: Bolt;
  readonly x: number;
  readonly y: number;
  /** Where its picture is: above its place on the wall while it is up on its arc. */
  readonly drawnY: number;
  readonly endX: number;
  readonly endY: number;
  readonly landsInMs: number;
  readonly reach: number;
  readonly power: number;
  readonly band: ArcBand | null;
}

export interface Landed {
  readonly x: number;
  readonly y: number;
  readonly power: number;
}

const powerOf = (b: Bolt): number => b.shot?.power ?? 0;

function incoming(b: Bolt, f: DepthFlight | undefined, topY: number): Incoming {
  const on = Math.max(0, b.left - (b.exact ? 0 : BOLT_OVERSHOOT));
  const lift = depthFire.live?.lift(b) ?? 0;
  return {
    key: b,
    x: b.x,
    y: b.y,
    drawnY: Math.max(topY, b.y - lift),
    endX: b.x + Math.cos(b.angle) * on,
    endY: b.y + Math.sin(b.angle) * on,
    landsInMs: (on / (BOLT_SPEED * (b.speed ?? 1))) * 1000,
    reach: BOLT_RADIUS * b.size,
    power: powerOf(b),
    band: f?.band ?? null,
  };
}

export class FlightWatch {
  coming: Incoming[] = [];
  landed: Landed[] = [];
  /** Throws set off since the last frame. */
  fresh = 0;
  private readonly _up = new Set<Bolt>();
  private _shots = 0;

  step(fire: CarnivalFire | null | undefined, topY: number): void {
    this.coming = [];
    this.landed = [];
    this.fresh = 0;
    if (!fire) return;
    this.fresh = Math.max(0, fire.shots - this._shots);
    this._shots = fire.shots;
    for (const b of fire._bolts) {
      if (b.alive && !b.held) {
        this._up.add(b);
        this.coming.push(incoming(b, depthFire.live?.flights.get(b), topY));
      } else if (!b.alive && this._up.delete(b)) {
        this.landed.push({ x: b.x, y: b.y, power: powerOf(b) });
      }
    }
  }
}

/** Whether a throw that has come to (x, y) is on the back line: a full pull that reached the fence. */
export function onBackLine(fire: CarnivalFire, x: number, y: number, lineY: number): boolean {
  const d = depthFire.live;
  if (!d) return Math.abs(y - lineY) <= FENCE_RUN.linePx;
  let best: Bolt | null = null;
  for (const b of fire._bolts) {
    if (!b.alive || b.held) continue;
    const far = (o: Bolt): number => Math.hypot(o.x - x, o.y - y);
    if (!best || far(b) < far(best)) best = b;
  }
  const f = best && d.flights.get(best);
  return !!f && Math.max(f.u, depthAt(y, d.place.span)) >= BACK_FROM;
}
