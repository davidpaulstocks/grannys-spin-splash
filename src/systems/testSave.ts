/**
 * The unlocked test links. `?guns=all` plays from a separate test save in
 * which every gun is already owned; `?unlock=all` plays from another in which
 * every gun is owned and every gig of every world holds three stars, so every
 * world and gig is open and every granny has joined. The player's real
 * save is never read or written while either link is in use (each test save
 * has its own storage key), so progress on the same device is safe. Test
 * links like `?venue=&gig=`, `?show=` and `?listen`, to be removed with them
 * before submission (BACKLOG.md).
 */

import { CARNIVAL_ENABLED } from '../carnivalFlag';
import { CONCERT_ENABLED } from '../concertFlag';
import { MAP_PLACES } from '../entities/world/mapPlaces.data';
import { DRY_SPELL_ENABLED } from '../dryFlag';
import { RESTORE_ENABLED, RESTORE_PARAM, RESTORE_PLACE_PARAM } from '../restoreFlag';

/** Which test save a link asks for: every gun owned, everything open, or the Concert at a chosen place. */
export type TestSaveKind = 'guns' | 'everything' | 'place';

const GUNS_PARAM = 'guns';
const UNLOCK_PARAM = 'unlock';
const ALL = 'all';

const PLACE_PARAM = 'concertplace';

/** The place `?concertplace=<placeId>` names (a real place on the map), or null. */
export function concertPlaceLink(search: string): string | null {
  const id = new URLSearchParams(search).get(PLACE_PARAM);
  return id !== null && MAP_PLACES.some((p) => p.id === id) ? id : null;
}

/** The test save the address asks for, or null for the player's own save. */
export function testSaveLink(search: string): TestSaveKind | null {
  const params = new URLSearchParams(search);
  if (concertPlaceLink(search) !== null) return 'place';
  if (params.get(UNLOCK_PARAM) === ALL) return 'everything';
  return params.get(GUNS_PARAM) === ALL ? 'guns' : null;
}

/**
 * Test links work in development and in a build made with `VITE_TEST_LINKS=1` (the owner's own
 * play-test site, set in .github/workflows/pages.yml). A plain `npm run build`, which is what goes
 * to Poki, has none of them: every link reads the address through `pageSearch()`, which is empty there.
 */
export const TEST_LINKS_ENABLED: boolean =
  import.meta.env.DEV || import.meta.env.VITE_TEST_LINKS === '1';

/** The page's query string for the test links: empty where they are switched off, or where there is no page (unit tests). */
export function pageSearch(): string {
  if (!TEST_LINKS_ENABLED || typeof window === 'undefined') return '';
  return window.location.search;
}

/** The address that turns the Dry Spell on in a build with test links, and the one that opens the map directly. */
const VERB_PARAM = 'verb';
const VERB_CONCERT = 'concert';
const VERB_RESTORE = 'restore';
const DRY_PARAM = 'dry';
const MAP_PARAM = 'map';
const ON = '1';
/** `?dry=0`: the old gig game, where test links work. */
const OFF = '0';

/**
 * Whether the new game (the show and the map) is on: when the constant is true, or when the address
 * says `?dry=1` and test links are enabled. Pure over its inputs so it is unit-tested.
 */
export function drySpellOn(
  search: string,
  enabled: boolean = DRY_SPELL_ENABLED,
  links: boolean = TEST_LINKS_ENABLED,
): boolean {
  const asked = links ? new URLSearchParams(search).get(DRY_PARAM) : null;
  if (asked === OFF) return false;
  return enabled || asked === ON;
}

/** True when the page is running the Dry Spell (the constant, or `?dry=1` where test links work). */
export function drySpellActive(): boolean {
  return drySpellOn(pageSearch());
}

/** `?concert=1` plays the Never-Ending Concert and `?concert=0` the Show and Map flow, where test links work. */
const CONCERT_PARAM = 'concert';

/**
 * Whether the Concert is the game: the constant, or what `?concert=1|0` says where test links work;
 * never when the Dry Spell itself is off (`?dry=0` still plays the old gig game). Pure, unit-tested.
 */
export function concertOn(
  search: string,
  enabled: boolean = CONCERT_ENABLED,
  links: boolean = TEST_LINKS_ENABLED,
  dry: boolean = DRY_SPELL_ENABLED,
  carnival = false,
): boolean {
  if (carnival || !drySpellOn(search, dry, links)) return false;
  const params = new URLSearchParams(search);
  const asked = links ? params.get(CONCERT_PARAM) : null;
  if (asked === OFF) return false;
  const verb = links ? params.get(VERB_PARAM) : null;
  if (verb !== null) return verb === VERB_CONCERT;
  return enabled || asked === ON;
}

/** True when the page is running the Concert (never while the Carnival is the game). */
export function concertActive(): boolean {
  const search = pageSearch();
  return concertOn(
    search,
    CONCERT_ENABLED,
    TEST_LINKS_ENABLED,
    DRY_SPELL_ENABLED,
    carnivalOn(search),
  );
}

/** `?map=1` (test links only) opens the map directly, whatever the flag says. */
export function mapLink(search: string): boolean {
  return TEST_LINKS_ENABLED && new URLSearchParams(search).get(MAP_PARAM) === ON;
}

/**
 * Whether the Colour-In Tour (RestoreScene) is the game: the constant, or what `?restore=1|0` says
 * where test links work; never when the Dry Spell itself is off (`?dry=0` still plays the old gig
 * game). `?restore=0` falls through to `concertOn`, so the Concert plays exactly as before. Pure.
 */
export function restoreOn(
  search: string,
  enabled: boolean = RESTORE_ENABLED,
  links: boolean = TEST_LINKS_ENABLED,
  dry: boolean = DRY_SPELL_ENABLED,
  carnival = false,
): boolean {
  if (carnival || !drySpellOn(search, dry, links)) return false;
  const params = new URLSearchParams(search);
  const asked = links ? params.get(RESTORE_PARAM) : null;
  if (asked === OFF) return false;
  const verb = links ? params.get(VERB_PARAM) : null;
  if (verb !== null) return verb === VERB_RESTORE;
  return enabled || asked === ON;
}

/** True when the page is running the Colour-In Tour (never while the Carnival is the game). */
export function restoreActive(): boolean {
  const search = pageSearch();
  return restoreOn(
    search,
    RESTORE_ENABLED,
    TEST_LINKS_ENABLED,
    DRY_SPELL_ENABLED,
    carnivalOn(search),
  );
}

/** The place `?restoreplace=<placeId>` names (a real place on the map), or null; only where test links work. */
export function restorePlaceLink(
  search: string,
  links: boolean = TEST_LINKS_ENABLED,
): string | null {
  if (!links) return null;
  const id = new URLSearchParams(search).get(RESTORE_PLACE_PARAM);
  return id !== null && MAP_PLACES.some((p) => p.id === id) ? id : null;
}

const CARNIVAL = 'carnival';
const PLACE_QUERY = 'place';

/**
 * Whether this page plays the Carnival. In a plain build (no test links, what goes to Poki) always,
 * while `CARNIVAL_ENABLED`. Where test links work, unless the address names an older flow: `?verb=`
 * with anything but `carnival`, `?dry=0`, `?concert=`, `?restore=`, `?show=`, `?venue=`, `?map=1`
 * or `?listen`. Pure over its inputs.
 */
export function carnivalOn(
  search: string,
  links: boolean = TEST_LINKS_ENABLED,
  enabled: boolean = CARNIVAL_ENABLED,
): boolean {
  const params = links ? new URLSearchParams(search) : null;
  const verb = params?.get(VERB_PARAM) ?? null;
  if (!enabled) return verb === CARNIVAL;
  if (!params) return true;
  if (verb !== null && verb !== CARNIVAL) return false;
  if (params.get(DRY_PARAM) === OFF) return false;
  if (params.get(MAP_PARAM) === ON) return false;
  return !['concert', RESTORE_PARAM, 'show', 'venue', 'listen'].some((k) => params.has(k));
}

/** True when the page plays the Carnival. */
export function carnivalActive(): boolean {
  return carnivalOn(pageSearch());
}

/**
 * Where a launch into the Carnival goes: the place `?place=<id>` names (test links only; the first
 * world otherwise, which the caller replaces with the resume point) and an optional `?rig=`.
 * Null when the page plays an older flow.
 */
export function carnivalLaunch(
  search: string,
  links: boolean = TEST_LINKS_ENABLED,
  enabled: boolean = CARNIVAL_ENABLED,
): { placeId: string; rig?: string; placeLinked: boolean } | null {
  if (!carnivalOn(search, links, enabled)) return null;
  const params = new URLSearchParams(links ? search : '');
  const id = params.get(PLACE_QUERY);
  const linked = id !== null && MAP_PLACES.some((p) => p.id === id);
  const rig = params.get('rig');
  const out = { placeId: linked ? (id as string) : 'garden', placeLinked: linked };
  return rig ? { ...out, rig } : out;
}

/**
 * The carnival prototype link: `?verb=carnival` (optionally `&place=<placeId>`, default the Garden)
 * plays the shooting-gallery scene. Only where test links work; null otherwise, so a plain
 * launch is never changed. Pure over its inputs.
 */
export function carnivalLink(
  search: string,
  links: boolean = TEST_LINKS_ENABLED,
): { placeId: string; rig?: string } | null {
  if (!links) return null;
  const params = new URLSearchParams(search);
  if (params.get(VERB_PARAM) !== CARNIVAL) return null;
  const id = params.get(PLACE_QUERY);
  const placeId = id !== null && MAP_PLACES.some((p) => p.id === id) ? id : 'garden';
  const rig = params.get('rig');
  return rig ? { placeId, rig } : { placeId };
}
