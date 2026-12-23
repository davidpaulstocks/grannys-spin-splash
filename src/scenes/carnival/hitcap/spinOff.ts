/**
 * The spin-off a capped creature takes on its last splash, as pure motion (unit-tested): it whirls,
 * swells, shoots up and away toward the nearer side, and fades as it leaves. Used by the swoopers,
 * whose old exit only sped along their path and did not read as beaten.
 */

import { SWOOP_EXIT } from './hitCap.data';

export interface SpinOff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  t: number;
  readonly dir: 1 | -1;
}

export interface SpinOffLook {
  readonly scale: number;
  readonly alpha: number;
}

/** A spin-off starting at (x, y), heading for the nearer side of a stage centred on `centreX` (`lean` breaks a tie). */
export function startSpinOff(x: number, y: number, centreX: number, lean: 1 | -1): SpinOff {
  const dir: 1 | -1 = x === centreX ? lean : x < centreX ? -1 : 1;
  return { x, y, vx: dir * SWOOP_EXIT.across, vy: -SWOOP_EXIT.up, rot: 0, t: 0, dir };
}

/** Steps `s` by `dt` seconds; true once it is over (it has had its time, or left the top `topY`, `r` px of body clear). */
export function stepSpinOff(s: SpinOff, dt: number, topY: number, r: number): boolean {
  s.t += dt;
  s.vy += SWOOP_EXIT.gravity * dt;
  s.x += s.vx * dt;
  s.y += s.vy * dt;
  s.rot += s.dir * SWOOP_EXIT.spin * dt;
  return s.t >= SWOOP_EXIT.seconds || s.y < topY - r;
}

/** How big and how visible it is `t` seconds in: a quick swell, then smaller and fading over the last third. */
export function spinOffLook(t: number): SpinOffLook {
  const k = Math.max(0, Math.min(1, t / SWOOP_EXIT.seconds));
  const swell = Math.sin(Math.min(1, k / 0.25) * (Math.PI / 2));
  const shrink = k > 0.4 ? (k - 0.4) / 0.6 : 0;
  return {
    scale: 1 + SWOOP_EXIT.swell * swell - 0.45 * shrink,
    alpha: k > 0.66 ? Math.max(0, 1 - (k - 0.66) / 0.34) : 1,
  };
}
