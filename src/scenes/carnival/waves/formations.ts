/**
 * Formations on the stage: the creatures a wave throws together come as one tight group that moves
 * in step (a row, a line up the stage or a crowd, by the launcher in Granny's hands), so a splash
 * chain is easy to set up. Only with Chain Splash on; the rules are in `formationRules.ts`.
 */

import { saveManager } from '../../../systems/SaveManager';
import { view } from '../../../utils/view';
import type { CarnivalTarget } from '../CarnivalTarget';
import { launcherIdFor } from '../launchers/launcherRules';
import { journeyIndexOf } from '../bosses/placeBossRules';
import { heldFormationNow, setHeldWorld } from '../launchers/held/heldNow';
import { payOn } from '../launchers/payArm';
import type { SpawnOptions, TargetField } from '../TargetField';
import { targetDef } from '../targets.data';
import { chainOn } from '../verb/verbArms';
import { activeSwarm } from './openingSwarm';
import { SWARM } from './swarm.data';
import { levelQuota } from '../level/levelState';
import { armedSize, bunchFormation, noteBunchMember, takeBunchSlot } from './bunchHold';
import {
  SOLO,
  USHER,
  formable,
  formationFor,
  groupedQuota,
  onStageAlong,
  slotOffset,
  type Formation,
} from './formationRules';

/** A creature joins the group of a leader thrown at most this long ago, s (the director may hand a group over a few frames). */
const JOIN_WINDOW_S = 0.4;

interface Group {
  leader: CarnivalTarget;
  members: CarnivalTarget[];
  /** Seconds the group has been hurried in for (0 once it is on the stage). */
  usherS: number;
  ushering: boolean;
}

/** The groups of a field, newest last: only the newest takes newcomers; every one still coming in is hurried in. */
const groups = new WeakMap<TargetField, Group[]>();

/** The group a wave brings now: by the launcher in Granny's hands (the save's selected blaster) and the view. */
export function formationNow(): Formation {
  if (!chainOn()) return SOLO;
  // A swarm wave: tight crowds of its own size, wherever the launcher would put a row.
  const sw = activeSwarm();
  if (sw) return { shape: 'cluster', size: sw.group, spacing: SWARM.spacing };
  const f = formationFor(launcherIdFor(saveManager.load().selectedGunId, payOn()), view.portrait);
  return heldFormationNow(f, view.portrait);
}

/** How many of a wave's throws arrive together (the director times them so). */
export function groupSize(): number {
  return formationNow().size;
}

/** A wave's count when its creatures come in groups (more of them, whole groups); the plain count otherwise. `placeId`: the world whose waves these are. */
export function groupQuota(quota: number, placeId?: string): number {
  if (placeId !== undefined) setHeldWorld(journeyIndexOf(placeId));
  return groupedQuota(levelQuota(quota), groupSize());
}

/**
 * Throws `defId` onto `field`, as `field.spawn` does. When a group's leader has just been thrown and
 * the group has room, the newcomer joins it instead: the same kind of creature, in step with the
 * leader, at its place in the formation.
 */
export function formed(
  field: TargetField,
  defId: string,
  opt: SpawnOptions,
): CarnivalTarget | null {
  const bs = armedSize();
  const slot = takeBunchSlot();
  const f = slot ? bunchFormation(bs) : formationNow();
  const def = targetDef(defId);
  if (f.size <= 1 || !formable(def.kind, def.hp, def.shield)) return field.spawn(defId, opt);
  const g = slot === 'first' ? undefined : groups.get(field)?.at(-1);
  const lead = g?.leader;
  const open =
    g &&
    lead &&
    lead.alive &&
    lead.state === 'live' &&
    lead.m.age <= JOIN_WINDOW_S &&
    g.members.length < f.size;
  if (!g || !lead || !open) {
    const t = field.spawn(defId, opt);
    if (t)
      groups.set(field, [
        ...(groups.get(field) ?? []).filter((o) => o.ushering),
        { leader: t, members: [t], usherS: 0, ushering: true },
      ]);
    if (t && slot) noteBunchMember(t, true);
    return t;
  }
  const t = field.spawn(lead.def.id, opt);
  if (!t) return null;
  const off = slotOffset(f, g.members.length, { x: Math.sign(lead.m.vx), y: Math.sign(lead.m.vy) });
  g.members.push(t);
  if (slot) noteBunchMember(t, false);
  const dx = off.dx * lead.size;
  const half = t.size / 2;
  const b = field.lanes;
  // Kept on the stage's height: a member that would stand past its top or bottom is tucked in.
  const y = Math.min(b.bottom - half, Math.max(b.top + half, lead.m.cy + off.dy * lead.size));
  const dy = y - lead.m.cy;
  Object.assign(t.m, lead.m, {
    x: lead.m.x + dx,
    y: lead.m.y + dy,
    cx: lead.m.cx + dx,
    cy: lead.m.cy + dy,
  });
  return t;
}

/**
 * Each frame: the newest group is hurried onto the stage along its own way in, until its last member
 * is wholly in view, so the whole formation is there to be splashed at once (a row that trailed in
 * one by one was picked off one by one, and never chained).
 */
export function usherFormations(field: TargetField, dtS: number): void {
  for (const g of groups.get(field) ?? []) if (g.ushering) usherGroup(field, g, dtS);
}

/** One group's hurry along its way in (see `usherFormations`). */
function usherGroup(field: TargetField, g: Group, dtS: number): void {
  const lead = g.leader;
  const live = g.members.filter((t) => t.alive && t.state === 'live');
  const sx = Math.sign(lead.m.vx);
  const sy = sx === 0 ? Math.sign(lead.m.vy) : 0;
  g.usherS += dtS;
  const b = field.bounds;
  const allIn = live.every((t) =>
    sx !== 0
      ? onStageAlong(t.m.x, t.size / 2, b.left, b.right)
      : onStageAlong(t.m.y, t.size / 2, b.top, b.bottom),
  );
  // A thrown creature (an arc) flies in fast by itself; one that stands still has no way in to hurry along.
  const hurried = lead.def.behaviour !== 'arc' && (sx !== 0 || sy !== 0);
  if (!hurried || live.length === 0 || allIn || g.usherS > USHER.maxS || lead.m.leaving) {
    g.ushering = false;
    return;
  }
  const step = USHER.pxPerS * dtS;
  for (const t of live) {
    t.m.x += sx * step;
    t.m.cx += sx * step;
    t.m.y += sy * step;
    t.m.cy += sy * step;
  }
}
