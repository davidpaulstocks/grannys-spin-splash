/** Which defs a gang place may throw (pure over its inputs, unit-tested); the field asks it once on every spawn. */

import { isFun, spectacleNow } from '../spectacle/spectacleRules';
import { TEST_LINKS_ENABLED, pageSearch } from '../../../systems/testSave';
import { GARDEN_LOOT } from '../gang/gang.data';
import { GANG_IDS } from '../gang/gangDefs';
import { gangFor } from '../gang/gangSwitch';
import { targetDef } from '../targets.data';
import { CAST2_ON, CAST2_PARAM, FIELD_OK, FLY_MOVES, HOVER_MOVES, SUBSTITUTE } from './cast2.data';

/** Whether the second pass is on for `place` (the switch, the gang, and where test links work `?cast2=0`). */
export function cast2For(
  place: string | undefined,
  search: string = pageSearch(),
  links: boolean = TEST_LINKS_ENABLED,
): boolean {
  // The second pass maps the Garden's cast (its substitutes, loot and field list): the other worlds have their own gangs and no mapping yet.
  if (!CAST2_ON || place !== 'garden' || !gangFor(place, search, links)) return false;
  return !(links && new URLSearchParams(search).get(CAST2_PARAM) === '0');
}

let guarded: string | null = null;
/** The scene sets the place whose spawns are guarded (null for none); one scene runs at a time. */
export function setGuardPlace(place: string | null): void {
  guarded = place;
}

/** The place whose spawns are guarded now (the scene's place for any gang place), or null. */
export const guardPlace = (): string | null => guarded;

/** True when `id` may be on a gang place's field as it is. */
export function mayStand(id: string, isBoss: boolean, isSinger: boolean): boolean {
  return (
    (spectacleNow() && isFun(id)) ||
    isBoss ||
    isSinger ||
    GANG_IDS.includes(id) ||
    FIELD_OK.includes(id) ||
    GARDEN_LOOT.includes(id)
  );
}

/** The gang member (or loot) that takes the place of a stray `id`: by what it is, then how it moves. */
export function substituteFor(id: string): string {
  const d = targetDef(id);
  if (d.kind === 'treat') return SUBSTITUTE.treat;
  if (d.kind === 'thief') return SUBSTITUTE.thief;
  if (d.hp >= 2 || d.kind === 'blocker') return SUBSTITUTE.heavy;
  if (FLY_MOVES.includes(d.behaviour)) return SUBSTITUTE.fly;
  if (HOVER_MOVES.includes(d.behaviour)) return SUBSTITUTE.hover;
  return SUBSTITUTE.ground;
}

/** The id to really spawn for `id` in the guarded place (`id` itself where nothing is guarded or it may stand). */
export function guardId(id: string): string {
  if (!guarded || !cast2For(guarded)) return id;
  const d = targetDef(id);
  return mayStand(id, !!d.boss, d.kind === 'singer') ? id : substituteFor(id);
}

/** Whether spawns are being guarded right now (a gang place with the second pass on). */
export const guardActive = (): boolean => !!guarded && cast2For(guarded);
