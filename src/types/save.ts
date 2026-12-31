/** SaveData v1 schema + migration types. CLAUDE.md §7.2. */

export const SAVE_VERSION = 1 as const;

/** The coins lying on the map (scenes/map/mapCoinRules.ts): a set is minted after every show and replaces the last. */
export interface MapCoinSet {
  /** Counts the sets minted, so a coin's place is the same on every reload and a new set puts them somewhere new. */
  serial: number;
  /** How many coins the set was minted with, and what each is worth. */
  count: number;
  value: number;
  /** The numbers (0 to count - 1) of the coins already collected. */
  taken: number[];
}

/** One segment of the wheel: a world, and whether it wears the golden frame. */
export interface WheelSegment {
  readonly id: string;
  readonly gold: boolean;
}

/** The wheel's pre-chosen result: the world, where it was chosen from, whether it is the golden show, the segments shown (in order round the wheel) and which spin it is. */
export interface WheelNext {
  readonly id: string;
  readonly from: string;
  readonly gold: boolean;
  readonly ring: readonly WheelSegment[];
  readonly spin: number;
}

export interface SaveData {
  /** Bump when introducing breaking schema changes; SaveManager migrates older payloads. */
  readonly version: typeof SAVE_VERSION;
  /** Total stars in the Granny Gold Vault (earn-only, never purchasable — §11.4). */
  vault: number;
  unlockedGrannies: readonly string[];
  /**
   * Grannies the player has been shown in Home's picker (a joined one not listed wears the NEW badge),
   * and grannies whose entrance has played (choosing one not listed plays it once). Absent from older
   * saves; the default-merge fills in `[]`.
   */
  grannySeen: readonly string[];
  grannyMet: readonly string[];
  unlockedGuns: readonly string[];
  /**
   * Upgrade level (1–5) of each gun, by gun id. A gun with no entry is level
   * 1, so older saves need no migration; the default-merge fills in `{}`.
   */
  gunLevels: Record<string, number>;
  selectedGrannyId: string;
  selectedGunId: string;
  selectedWorldId: string;
  highScore: number;
  /**
   * Best score per world id (2026-09-12). The game has no fail state by
   * design — the 6-year-old playtest that greenlit it said "every single
   * day" about a game you cannot lose — so a personal best is what gives an
   * individual run a stake without ever punishing a child: you can only
   * not-beat-it-yet. Per world rather than global because the worlds differ
   * enough in spinner count that one global number would make the bigger
   * worlds the only ones worth playing.
   *
   * Absent from older saves; `SaveManager`'s default-merge fills in `{}`, so
   * no migration is needed.
   */
  bestByWorld: Record<string, number>;
  /**
   * Best star rating (0–3) on each gig, by venue id — the tour's progress
   * (docs/ENGAGEMENT_DESIGN.md). Absent from older saves; the default-merge
   * fills in `{}`, which reads as "no gig passed yet".
   */
  gigStars: Record<string, readonly number[]>;
  /**
   * Best coin total on each gig, by venue id and gig index (docs/REWARD_LOOP.md):
   * the number the results screen asks a player to beat. Absent from older
   * saves; the default-merge fills in `{}`, which reads as "never played".
   */
  gigBest: Record<string, readonly number[]>;
  /**
   * Best stars (0 to 3) on each place's show, by place id (the Dry Spell, docs/DRY_SPELL_PLAN.md).
   * One star restores a place. Absent from older saves; the default-merge fills in `{}`.
   */
  showStars: Record<string, number>;
  /**
   * Places that have been opened for good (the place after one that was passed). An older save has
   * every place it had opened under the earlier rule (one star opened the next) written in when it
   * is read, so the rule of 2026-12-08 (three stars to pass from the third place) takes nothing away.
   */
  openedPlaces: string[];
  /** The economy the save's coins were earned under (systems/economyMigration.ts). Absent from older saves, which read as 0 and have their bank cut once. */
  economyVersion: number;
  /** Shows still to be finished before another blaster may be bought: set to 1 by a purchase, counted down by each finished show (systems/purchaseLock.ts). Absent from older saves; the default-merge fills in 0. */
  purchaseLockShows: number;
  /** True once a show has been started since the last purchase; only then does a finished show lift the lock. Absent from older saves; read as false. */
  purchaseLockArmed: boolean;
  /** The coins on the map and which have been collected. Absent from older saves; the default-merge fills in none. */
  mapCoins: MapCoinSet;
  /** The Never-Ending Concert, per place id: musicians seated and padlocks broken (scenes/concert/concertState.ts). Absent from older saves; the default-merge fills in `{}`. */
  concert: Record<string, ConcertPlace>;
  /** The Colour-In Tour, per place id: musicians back, padlocks popped, whether the place is done and the colour layer's saved strokes (scenes/restore/restoreState.ts). Absent from older saves; the default-merge fills in `{}`. */
  restore: Record<string, RestorePlace>;
  /** How well the freed bandleaders throw water (0 = none bought). Absent from older saves; the default-merge fills in 0. */
  concertHelperLevel: number;
  /** True once the Concert's one-time migration (restored places complete, bank capped) has run (systems/economyMigration.ts). Absent from older saves; read as false. */
  concertMigrated: boolean;
  /** Big-prize steps already claimed on the prize path (scenes/concert/prizePath.ts). Absent from older saves; the default-merge fills in `[]`. */
  prizesClaimed: number[];
  /** Places whose end-of-place treasure chest has been opened (scenes/concert/chest/placeChest.ts). Absent from older saves; read as none. */
  chestsOpened?: string[];
  /** Guest stars whose signed photo has been won (scenes/concert/guests). Absent from older saves; the default-merge fills in `[]`. */
  guestsMet: string[];
  /** Water paints owned (entities/waterParticle/paints.data.ts). Absent from older saves; the default-merge fills in `['own']`. */
  ownedPaints: string[];
  /** The water paint in use. Absent from older saves; the default-merge fills in `'own'`. */
  paint: string;
  /** The Grand Finale's button has appeared on the map with its fanfare (once, when the last place is restored). Absent from older saves; the default-merge fills in false. */
  finaleSeen: boolean;
  /** The gestures (hold, tap, sweep) the player has performed in a show, so the hint hand stops teaching them. Absent from older saves; the default-merge fills in `[]`. */
  gesturesDone: string[];
  /** True once the Colour-In Tour's one-time map moment (the painted map after the third place) has been shown (scenes/restore/interlude/). Absent from older saves; read as false. */
  restoreMapSeen?: boolean;
  /** The Concert's first purchases already taught with the hand ('seat', 'blaster', 'helper'), or bought before it came. Absent from older saves; the default-merge fills in `[]`. */
  teachDone: string[];
  /** How many real taps (a press and release in place) the player has made on a struck instrument, counted up to the teaching's cap (scenes/show/tapTeaching.ts). Absent from older saves; the default-merge fills in 0. */
  tapsMade: number;
  /** The longest the beach ball has been kept up, in knocks (scenes/carnival/props). Absent from older saves; read as 0. */
  ballBest?: number;
  /** The best of each carnival prop besides the ball: hoops in a row, squeaks, see-saw flings (scenes/carnival/props). Absent from older saves; read as none. */
  propBests?: { hoop?: number; duck?: number; seesaw?: number };
  /** The Carnival's band album: the stars (1 to 3) each freed singer was won with, by place id (scenes/carnival/win/album.ts). Absent from older saves; read as none. */
  carnivalFreed?: Record<string, number>;
  /** The wheel of worlds' pre-chosen next world (scenes/carnival/wheel/): chosen and saved a few seconds into a world so a reload cannot re-roll. Absent: none chosen. */
  wheelNext?: WheelNext;
  /** The world being played under the wheel (a reload resumes it, no spin). Absent: none. */
  wheelCurrent?: string;
  /** The world whose show is a gold show (double gold), won on the wheel's golden segment. Absent: none. */
  wheelGoldWorld?: string;
  /** Spins landed, ever (the golden segment appears from the third). Absent: 0. */
  wheelSpins?: number;
  /** The wheel's lap: 0 until all 25 worlds are freed, then it refills and counts up. Absent: 0. */
  wheelLap?: number;
  /** The worlds freed in the current lap after the first (lap one reads `carnivalFreed`). Absent: none. */
  wheelDone?: readonly string[];
  /** Every world started in the current lap (so the wheel offers never-started worlds before lost ones). Absent: none. */
  wheelStarted?: readonly string[];
  /** The Carnival's line-up: up to three freed singers who stand beside Granny and give their perks (scenes/carnival/bandpower/). Absent: the three most recently freed. */
  carnivalLineup?: string[];
  /** The Carnival's gold, kept between plays: what the next launcher is bought with (scenes/carnival/shop/). Absent from older saves; read as 0. Apart from `vault`, whose coins were earned in the older games at their prices. */
  carnivalGold?: number;
  /** The economy `carnivalGold` is counted in: absent (1) before every launcher multiplied its gold, 2 since (an older save's gold is scaled up once), 3 since a world pays just enough for its blaster (an older bank is cut once to the next one's price, scenes/carnival/shop/bankMigration.ts). */
  carnivalEconomy?: number;
  /** The launcher order the owned ids were written in: 1 once the exciting early ladder's swaps are applied (scenes/carnival/launchers/ladderExciting.data.ts). Absent from older saves, which are swapped once on read. */
  carnivalLadder?: number;
  /** True once the player has fired a full charged blast (scenes/carnival/charge/lessonState.ts): the set piece and the lesson are done. Absent: never. */
  chargeFirstBlast?: boolean;
  /** Full charged blasts fired ever (the lesson stops for good after two). Absent: none. */
  chargeBlasts?: number;
  /** Random seed that deals this player's experiment arms (0 until dealt). Absent from older saves; read as 0. */
  experimentSeed: number;
  /** The arm dealt for each experiment, kept for good (systems/experiments.ts). Absent from older saves; the default-merge fills in `{}`. */
  experimentArms: Record<string, string>;
  /** The one mission on the go: its position in `MISSIONS` and progress toward it (systems/Missions.ts). */
  mission: { readonly index: number; readonly progress: number };
  /** Blasters already tried for a rewarded video: each may be tried once (ui/gunTrial.ts). Absent from older saves; read as none. */
  triedGuns: readonly string[];
  /** The last day a daily gift was taken (`YYYY-MM-DD`, '' if never) and the streak it set (systems/DailyGift.ts). */
  daily: { readonly lastDay: string; readonly streak: number };
  /**
   * False until the player fires for the first time. Drives the one-time
   * onboarding in CLAUDE.md §6.5 (splash hint + in-game ghost finger) and
   * nothing else, so it never needs to be accurate about anything beyond
   * "has this person ever played".
   */
  hasPlayed: boolean;
}

/** One place's Concert: the musicians on its stage and the padlocks of its cage already broken (0 to 3). */
export interface ConcertPlace {
  seats: number;
  padlocks: number;
  /** Musician variants by seat index (scenes/concert/variants): 'shiny' | 'wet' | 'rainbow' | 'gold'. */
  variants?: Record<number, string>;
}

/** One place of the Colour-In Tour as saved: musicians back (0 to its band), padlocks popped (0 to 3), done once its bandleader is back, and the colour layer's own serialised strokes. */
export interface RestorePlace {
  back: number;
  padlocks: number;
  done: boolean;
  wash?: string;
}

export interface SaveMigration<From, To> {
  readonly fromVersion: number;
  readonly toVersion: number;
  migrate: (input: From) => To;
}
