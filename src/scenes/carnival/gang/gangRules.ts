/** What a gang place throws and how its members react (pure, unit-tested; the hooks in the director and the hit code call these). */

import { BADDIE_RECIPES, GANG_EXITS, GANG_SETS, type GangSet } from './gang.data';
import { GANG_IDS } from './gangDefs';
import { gangFor } from './gangSwitch';
import type { Reaction } from '../reactions.data';
import { STATE_RECIPES, type StateRecipe, type TState } from '../transform.data';
import type { WaveTheme } from '../waves/waveThemes.data';

export { gangFor };

/** The gang of `placeId` (undefined for a place with none). */
export const gangSetOf = (placeId: string | undefined): GangSet | undefined =>
  placeId !== undefined && Object.hasOwn(GANG_SETS, placeId) ? GANG_SETS[placeId] : undefined;

/** `theme` as a gang place plays it: the gang's pool, picture and lead in the theme's own pace and shape (null for a place with no gang). */
export function gangTheme(
  theme: WaveTheme,
  placeId: string,
  on: boolean = gangFor(placeId),
): WaveTheme | null {
  const row = on ? gangSetOf(placeId)?.themes[theme.id] : undefined;
  if (!row) return null;
  const { lead: _lead, star: _star, ...rest } = theme;
  return { ...rest, icon: row.icon, pool: row.pool, ...(row.lead ? { lead: row.lead } : {}) };
}

/** Friends are never thrown: a gang place sends no singers (its own caged friend is the one who sings). */
export const throwsSingers = (placeId: string, on: boolean = gangFor(placeId)): boolean => !on;

/** Every id a gang place may throw: its gang, its loot, and the set pieces and boss it brings (for the cast test). */
export const gangCast = (): readonly string[] => [
  ...GANG_IDS,
  ...Object.values(GANG_SETS).flatMap((g) => g.loot),
];

/** The exits of `def` when it is a gang member: comic and bloodless (null: the kind's own exits). */
export function gangExits(defId: string | undefined, kind: string): readonly Reaction[] | null {
  const m = Object.values(GANG_SETS)
    .flatMap((g) => g.members)
    .find((g) => g.id === defId);
  if (!m) return null;
  const table =
    m.role === 'miniboss'
      ? GANG_EXITS.big
      : kind === 'thief'
        ? GANG_EXITS.thief
        : GANG_EXITS.fodder;
  return table as readonly Reaction[];
}

/** Whether `defId` may throw at Granny: a gang place's angry ones are its shooters only; others keep the old rule (null). */
export function mayShoot(
  defId: string,
  placeId: string,
  on: boolean = gangFor(placeId),
): boolean | null {
  return on ? (gangSetOf(placeId)?.shooters.includes(defId) ?? false) : null;
}

/** How a character looks in `state`: a gang member that is struck goes soggy and dizzy (never gold, haloed or crowned); a friend keeps the old look. */
export function recipeFor(state: TState, friend: boolean, gang: boolean): StateRecipe {
  if (friend || !gang) return STATE_RECIPES[state];
  const r = state === 'dormant' ? BADDIE_RECIPES.dormant : BADDIE_RECIPES.activated;
  return {
    ...STATE_RECIPES.dormant,
    ...r,
    tint: 0xffffff,
    haloAlpha: 0,
    crown: false,
  };
}

/** The creatures the first-run lessons use in place of the duck and the gull when the place has a gang (the Mole Miner sways, the Crowling flies). */
const LESSON_STAND_IN: Readonly<Record<string, string>> = {
  rubber_duck: 'gang_mole',
  seagull: 'gang_crowling',
};

/** The def a first-run lesson throws in `placeId`: the gang's stand-in there, the plain def elsewhere. */
export function lessonDef(defId: string, placeId: string, on: boolean = gangFor(placeId)): string {
  return (on && LESSON_STAND_IN[defId]) || defId;
}
