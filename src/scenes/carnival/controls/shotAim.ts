/**
 * Where a shot goes and what it may hit, settled at the moment it is thrown: the tap assist (unless a
 * sling or a flick has already resolved the aim), a prize under the aim, and the pull of the lit cage.
 */

import { clickLocked } from '../deskclick/clickLock';
import { lessonAim } from '../first30/first30State';
import { assistStrength } from '../powerRules';
import { insideAny, prizeAt, resolveTapAim, type ResolvedAim } from './aimRules';
import type { FireHost, ShotOptions } from './fire.types';

/** A shot's settled aim: the point, and the limits on what the bolt may meet on the way. */
export interface SettledAim {
  readonly x: number;
  readonly y: number;
  /** The aim sits on a fixture: no homing, no ricochet away from it. */
  readonly fixed: boolean;
  /** The bolt flies over everything to the cage. */
  readonly cageOnly: boolean;
  /** Locked on a prize: the bolt is tested only against the thing with this id. */
  readonly onlyId: number | undefined;
}

/**
 * Settles a shot thrown at (`aimX`, `aimY`). `first` is the very first shot of a run (always dead on the
 * nearest creature); `touch` says a finger is aiming (a wider assist).
 */
export function settleAim(
  host: FireHost,
  aimX: number,
  aimY: number,
  o: ShotOptions,
  first: boolean,
  touch: boolean,
): SettledAim {
  // A lesson is out and this throw was meant for it: it lands there.
  const taught = o.cageOnly || clickLocked() ? null : lessonAim(() => host.muzzle(), aimX, aimY);
  if (taught) return { ...taught, fixed: false, cageOnly: false };
  const strength = first || o.forgiving ? 1 : assistStrength(host.runMs());
  const entries = o.resolved ? [] : host.assistTargets();
  const r: ResolvedAim = o.resolved
    ? { x: aimX, y: aimY, fixed: o.fixed ?? false }
    : resolveTapAim(aimX, aimY, entries, { first, strength, touch: touch || !!o.forgiving });
  // The lit cage takes a press near it, but never one that is on a creature, a prop or the Gong:
  // the bottom props stand within the cage's pull, which used to swallow every tap on them.
  const onThing = r.fixed || insideAny(aimX, aimY, entries) !== null;
  const caged = first || o.resolved || onThing ? null : (host.cageAim?.(r.x, r.y) ?? null);
  const at = caged ?? r;
  return {
    x: at.x,
    y: at.y,
    fixed: r.fixed && !caged,
    cageOnly: !!caged || !!o.cageOnly,
    onlyId: r.prizeId ?? (o.resolved ? prizeAt(at.x, at.y, host.assistTargets())?.id : undefined),
  };
}
