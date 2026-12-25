/**
 * All localStorage I/O — try/catch wrapped, JSON serialised. CLAUDE.md
 * §7.3 rule 7.
 *
 * `load()` caches after its first read so repeated calls in one frame
 * don't hit localStorage repeatedly — but that means two independent
 * `SaveManager` instances (e.g. one per scene) can drift: one writes
 * through `save()`, the other's stale cache never finds out. Confirmed
 * live (Sprint 5): GameScene's own instance correctly banked a run's
 * score, but SplashScene's separate instance still showed the vault at 0
 * after "Play Again". Fixed by exporting one shared `saveManager`
 * singleton below — every scene imports and uses *that*, not `new
 * SaveManager()`. The class itself stays exported for tests, which
 * deliberately want fresh, isolated instances.
 */

import { DEFAULT_GRANNY_ID, GRANNY_DEFS } from '../entities/granny/granny.data';
import { DEFAULT_GUN_ID, GUN_DEFS, RETIRED_GUN_IDS } from '../entities/gun/gun.data';
import { LADDER_EXCITING, swapOwned } from '../scenes/carnival/launchers/ladderExciting.data';
import { DEFAULT_PAINT } from '../entities/waterParticle/paints.data';
import { GIGS_PER_VENUE } from '../entities/world/gigs.data';
import {
  ECONOMY_VERSION,
  migrateConcert,
  migrateEconomy,
  nextConcertPrice,
} from './economyMigration';
import { MAP_PLACES } from '../entities/world/mapPlaces.data';
import { DEFAULT_WORLD_ID, WORLD_DEFS } from '../entities/world/world.data';
import { SAVE_VERSION, type SaveData } from '../types/save';

import { concertPlaceLink, pageSearch, testSaveLink, type TestSaveKind } from './testSave';
import { CONCERT_TEST_COINS, concertTestState } from './concertTestSave';

const STORAGE_KEY = 'grannySpinSplash.save.v1';
/** Where each test link keeps its own save, apart from the player's (testSave.ts). */
const TEST_STORAGE_KEYS: Record<TestSaveKind, string> = {
  guns: 'grannySpinSplash.testSave.v1',
  everything: 'grannySpinSplash.testSaveAll.v1',
  place: 'grannySpinSplash.testSavePlace.v1',
};
/** The stars the everything-open test save holds on every gig: the most a gig gives. */
const TEST_STARS_PER_GIG = 3;

/**
 * Wraps every read/write of the player's persisted progress. Every
 * localStorage call is try/catch guarded so incognito mode (or any
 * environment that throws on storage access) never crashes the game
 * (CLAUDE.md §3 rule 4) — it silently falls back to an in-memory default.
 */
export class SaveManager {
  private _cache: SaveData | null = null;
  private readonly _key: string;

  /** A test kind plays from that link's separate, already-unlocked save (testSave.ts). */
  constructor(
    private readonly _test: TestSaveKind | null = null,
    private readonly _concertPlace: string | null = null,
  ) {
    this._key = _test ? TEST_STORAGE_KEYS[_test] : STORAGE_KEY;
  }

  /** Returns the player's saved progress, or a fresh default if none exists / storage is blocked. */
  load(): SaveData {
    if (!this._cache) {
      this._cache = this._readFromStorage() ?? this._defaultSave();
    }
    return this._cache;
  }

  /** Persists progress. Never throws — silently no-ops if storage is unavailable. */
  save(data: SaveData): void {
    this._cache = data;
    try {
      localStorage.setItem(this._key, JSON.stringify(data));
    } catch {
      // Incognito / storage disabled — gameplay must never be gated on this (CLAUDE.md §3 rule 4).
    }
  }

  private _readFromStorage(): SaveData | null {
    try {
      const raw = localStorage.getItem(this._key);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as Partial<SaveData>;
      if (parsed.version !== SAVE_VERSION) return null; // no migrations exist yet at v1
      // A save with no economy version was written before the new economy: it reads as 0, not as the default.
      const merged = {
        ...this._defaultSave(),
        ...parsed,
        economyVersion: parsed.economyVersion ?? 0,
        // A save with no Concert stamp predates the Concert: it is migrated once, not read as already done.
        concertMigrated: parsed.concertMigrated ?? false,
      };
      // An older save's launchers trade rungs once, so each keeps the rung it held (the exciting early ladder).
      if (LADDER_EXCITING && parsed.carnivalLadder === undefined) {
        Object.assign(merged, swapOwned(merged), { carnivalLadder: 1 });
      }
      if (parsed.openedPlaces === undefined) {
        merged.openedPlaces = legacyOpenedPlaces(merged.showStars);
      }
      // Whatever costs nothing is owned: the free blasters changed on 2026-12-07 (the Garden Hose took
      // The Squirter's place), and an older save should not be asked to buy a blaster that is free.
      const free = GUN_DEFS.filter((g) => g.cost === 0 && !merged.unlockedGuns.includes(g.id));
      const owned =
        free.length === 0
          ? merged
          : { ...merged, unlockedGuns: [...merged.unlockedGuns, ...free.map((g) => g.id)] };
      // A retired blaster (the Drip Pistol, the Garden Hose) can no longer be the one in hand.
      if (RETIRED_GUN_IDS.includes(merged.selectedGunId)) merged.selectedGunId = DEFAULT_GUN_ID;
      // A save from before the new economy has its bank cut once (and is written back stamped).
      const priced = this._test === null ? migrateEconomy(owned) : owned;
      // Places an older save restored in the Show count as complete in the Concert (once).
      const migrated =
        this._test === null ? migrateConcert(priced, nextConcertPrice(priced)) : priced;
      if (migrated !== owned) {
        try {
          localStorage.setItem(this._key, JSON.stringify(migrated));
        } catch {
          // Storage blocked: the cut is made again on the next read, which changes nothing.
        }
      }
      return migrated;
    } catch {
      return null;
    }
  }

  /**
   * A fresh player starts with every 0★ launch item already unlocked, not
   * just the single default — CLAUDE.md §8.1's roster has two free
   * grannies and two free guns specifically "to validate the splash-screen
   * carousel works with multiple unlocked items from run one".
   */
  private _defaultSave(): SaveData {
    const everything = this._test === 'everything';
    const grannies = everything ? GRANNY_DEFS.map((g) => g.id) : [];
    return {
      version: SAVE_VERSION,
      vault: this._test === 'place' ? CONCERT_TEST_COINS : 0,
      unlockedGrannies: GRANNY_DEFS.filter((g) => everything || g.starsToJoin === 0).map(
        (g) => g.id,
      ),
      grannySeen: grannies,
      grannyMet: grannies,
      unlockedGuns: GUN_DEFS.filter((g) => this._test !== null || g.cost === 0).map((g) => g.id),
      gunLevels: {},
      selectedGrannyId: DEFAULT_GRANNY_ID,
      selectedGunId: DEFAULT_GUN_ID,
      selectedWorldId: DEFAULT_WORLD_ID,
      highScore: 0,
      bestByWorld: {},
      // Three stars on every gig opens every world and gig for the everything-open test save.
      gigStars: everything
        ? Object.fromEntries(
            WORLD_DEFS.map((w) => [
              w.id,
              new Array<number>(GIGS_PER_VENUE).fill(TEST_STARS_PER_GIG),
            ]),
          )
        : {},
      gigBest: {},
      // The everything-open test save holds three stars on every place: the whole map is restored.
      showStars: everything
        ? Object.fromEntries(MAP_PLACES.map((p) => [p.id, TEST_STARS_PER_GIG]))
        : {},
      openedPlaces: everything ? MAP_PLACES.map((p) => p.id) : [],
      economyVersion: ECONOMY_VERSION,
      carnivalLadder: 1,
      purchaseLockShows: 0,
      purchaseLockArmed: false,
      mapCoins: { serial: 0, count: 0, value: 0, taken: [] },
      concert: concertTestState(this._test, this._concertPlace),
      restore: {},
      concertHelperLevel: 0,
      // A fresh save has nothing to migrate: only an older save read from storage starts false.
      concertMigrated: true,
      prizesClaimed: [],
      guestsMet: [],
      ownedPaints: [DEFAULT_PAINT],
      paint: DEFAULT_PAINT,
      finaleSeen: false,
      gesturesDone: [],
      teachDone: [],
      tapsMade: 0,
      experimentSeed: 0,
      experimentArms: {},
      mission: { index: 0, progress: 0 },
      triedGuns: [],
      daily: { lastDay: '', streak: 0 },
      // A test save lands on Home, where the Shop is, not in a first gig.
      hasPlayed: this._test !== null,
    };
  }
}

/** The places an older save had opened under the earlier rule: one star on a place opened the next. */
export function legacyOpenedPlaces(showStars: Record<string, number>): string[] {
  const opened: string[] = [];
  MAP_PLACES.forEach((place, index) => {
    const next = MAP_PLACES[index + 1];
    if (next && (showStars[place.id] ?? 0) > 0) opened.push(next.id);
  });
  return opened;
}

/** The one shared instance every scene/system should use — see the class-level doc comment for why. */
export const saveManager = new SaveManager(
  testSaveLink(pageSearch()),
  concertPlaceLink(pageSearch()),
);
