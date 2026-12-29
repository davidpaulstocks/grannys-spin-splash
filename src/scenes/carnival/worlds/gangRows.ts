/**
 * The gang of every place that has one, as data: one row each (members, loot, wave themes, first seconds, shooters, the lesson stand-ins and the
 * marks' colours). A new place adds one file `worlds/<place>.gang.ts` and one line here; every gang rule reads the row of the place it is asked about.
 */

import {
  GANG_COLOURS,
  GANG_SHOOTERS,
  GARDEN_EARLY,
  GARDEN_GANG,
  GARDEN_LOOT,
  GARDEN_THEMES,
  type GangMember,
} from '../gang/gang.data';
import { WORKSHOP_ROW } from './workshop.gang';

export interface GangRow {
  readonly place: string;
  readonly members: readonly GangMember[];
  /** Gold, faceless things its waves may still throw. */
  readonly loot: readonly string[];
  /** What each wave theme throws there (`lead` first). */
  readonly themes: Readonly<
    Record<string, { icon: string; pool: readonly string[]; lead?: string }>
  >;
  /** The first seconds of a run draw only from these. */
  readonly early: readonly string[];
  /** Only these may be angry (throw). */
  readonly shooters: readonly string[];
  /** The def a first-run lesson throws in place of the old duck or gull. */
  readonly lessons: Readonly<Record<string, string>>;
  /** The neckerchief: its cloth, its patch, and whether the patch is a hex bolt (else a round button). */
  readonly colours: { readonly cloth: number; readonly patch: number; readonly hex: boolean };
}

const GARDEN_ROW: GangRow = {
  place: 'garden',
  members: GARDEN_GANG,
  loot: GARDEN_LOOT,
  themes: GARDEN_THEMES,
  early: GARDEN_EARLY,
  shooters: GANG_SHOOTERS,
  lessons: { rubber_duck: 'gang_mole', seagull: 'gang_crowling' },
  colours: { cloth: GANG_COLOURS.cloth, patch: GANG_COLOURS.patch, hex: false },
};

export const GANG_ROWS: readonly GangRow[] = [GARDEN_ROW, WORKSHOP_ROW];

/** The row of `place` (undefined: it has no gang). */
export const rowOf = (place: string | undefined): GangRow | undefined =>
  GANG_ROWS.find((r) => r.place === place);

/** Every member of every gang. */
export const ALL_MEMBERS: readonly GangMember[] = GANG_ROWS.flatMap((r) => r.members);

/** The row a member (by its target id) stands in. */
export const rowOfMember = (id: string | undefined): GangRow | undefined =>
  GANG_ROWS.find((r) => r.members.some((m) => m.id === id));

/** The member with this target id. */
export const memberOf = (id: string | undefined): GangMember | undefined =>
  ALL_MEMBERS.find((m) => m.id === id);
