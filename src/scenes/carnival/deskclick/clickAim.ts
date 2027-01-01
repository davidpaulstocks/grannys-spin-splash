/** What the mouse's scheme asks: the creature its cursor means, the plan put onto it, and the lock its throw leaves under. */

import type { CarnivalFire } from '../CarnivalFire';
import type { AimEntry } from '../controls/aimRules';
import { lockTargetOf } from '../controls/lock/lockRules';
import type { Hittable } from '../controls/fire.types';
import { depthFire } from '../depthfire/DepthFire';
import type { LaunchPlan } from '../launchers/planLaunch';
import { setClickLock } from './clickLock';
import { mainOffset, pickClick, seenAt } from './deskclickRules';

interface Pt {
  readonly x: number;
  readonly y: number;
}

/** A burst's last bomb leaves well within this, ms. */
const BURST_TAIL_MS = 120;

const missile = (h: Hittable): AimEntry => ({ id: h.id, t: { x: h.x, y: h.y, r: h.r } });

/** The thing a click at `at` takes (a creature, a prize, the villain's weak point or his bomb in the air), or null. */
export function clickedAt(fire: CarnivalFire, at: Pt, keepId?: number): AimEntry | null {
  const { host } = fire;
  const aims = host.assistTargets();
  const flying = host
    .hittables()
    .filter((h) => h.kind === 'missile' && !aims.some((e) => e.id === h.id));
  return pickClick(at, [...aims, ...flying.map(missile)], keepId);
}

/** The clicked thing as it is now, or null when it has gone. */
export function stillThere(fire: CarnivalFire, id: number): AimEntry | null {
  const e = fire.host.assistTargets().find((q) => q.id === id);
  if (e) return e;
  const h = fire.host.hittables().find((q) => q.id === id && q.kind === 'missile');
  return h ? missile(h) : null;
}

/** The plan `lp` with its line, landing and brackets on `e` itself (the bomb follows it, so it is not led). */
export function ontoClicked(fire: CarnivalFire, lp: LaunchPlan, e: AimEntry, m: Pt): LaunchPlan {
  if (lp.plan.cageOnly) return lp;
  const s = seenAt(e);
  const end = { x: s.x, y: s.y };
  const plan = { ...lp.plan, angle: Math.atan2(end.y - m.y, end.x - m.x), point: end };
  const on: LaunchPlan = {
    ...lp,
    plan,
    point: end,
    end,
    points: [m, end],
    locks: [
      lockTargetOf({ ...e, t: { ...e.t, ...end }, seen: end }),
      ...lp.locks.filter((l) => l.id !== e.id).slice(0, lp.rings.length),
    ],
    ...(lp.shots?.length ? { shots: [end, ...lp.shots.slice(1)] } : {}),
  };
  return depthFire.live?.bend(on, m, fire.launcher) ?? on;
}

/** The release about to leave belongs to `e` (null: to nothing, it lands where it points). */
export function lockRelease(fire: CarnivalFire, lp: LaunchPlan, e: AimEntry | null): void {
  if (!e || lp.plan.cageOnly) return setClickLock(null);
  const { burst, burstGapMs } = fire.launcher;
  const m = fire.host.muzzle();
  const turn = lp.shots && lp.shots.length > 1 ? 0 : mainOffset(lp.spread);
  const a = Math.atan2(lp.point.y - m.y, lp.point.x - m.x) + turn;
  const d = Math.hypot(lp.point.x - m.x, lp.point.y - m.y);
  setClickLock({
    id: e.id,
    spot: { x: m.x + Math.cos(a) * d, y: m.y + Math.sin(a) * d },
    until: performance.now() + Math.max(0, burst - 1) * burstGapMs + BURST_TAIL_MS,
    where: e.t.boss
      ? () => {
          const w = stillThere(fire, e.id);
          return w ? seenAt(w) : null;
        }
      : null,
  });
}
