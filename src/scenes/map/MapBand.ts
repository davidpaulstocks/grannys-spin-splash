/**
 * The map sings (the scene piece; the rules are `mapMusic.ts`): as Granny walks near a place she hears its band (`mapMusic.ts` decides which, how
 * many musicians and how loud). One band at a time; when the nearest place changes the old band
 * fades out over 400 ms and the new one starts. It is written against a small `BandPlayer`, and
 * the real one drives the game's orchestra singleton the way ListenScene does.
 *
 * What the orchestra cannot do today without a change in `src/audio/` (not made here): it has no
 * per-band level control (the only volume is the bus's master gain, which this borrows and gives
 * back), and no way to fade one band while it plays other than the master gain.
 */

import { audioBus } from '../../audio/AudioBus';
import { audioOrchestra, BAND_BUS } from '../../audio/AudioOrchestra';
import { menuMusic, MENU_LEVELS } from '../../audio/MenuMusic';
import { resolveScore } from '../../audio/scores';
import {
  BAND_FADE_MS,
  bandPlan,
  chooseBand,
  placeIsHeard,
  seatCharges,
  travellingChanged,
  travellingLevel,
  TRAVEL_FADE_MS,
  type Audible,
  type BandPlan,
  type PlaceMusicState,
} from './mapMusic';
import type { Point } from './mapRules';

/** How the band is driven: the orchestra in the game, a fake in tests. */
export interface BandPlayer {
  start(worldId: string, pans: readonly number[]): void;
  stop(): void;
  mix(charges: readonly number[]): void;
  setFullness(value: number, snap: boolean): void;
  setResolved(resolved: boolean): void;
  /** The level, 0 (silent) to 1 (normal), reached over `ms`. */
  setLevel(level: number, ms: number): void;
  /** Gives the volume back to the bus as it was. */
  restoreLevel(): void;
  /**
   * How loud Granny's travelling theme is, 0 to 1 of its map level, reached over `ms` (it starts if it
   * is not playing, and is left playing when the map goes). Optional: a player with none has no theme.
   */
  setTravelling?(level: number, ms: number): void;
}

/** How far apart the seats are panned. */
const PAN_SPREAD = 0.7;
/** The shortest time constant of a level change, ms. */
const MIN_LEVEL_MS = 360;

/** The orchestra as a band player. */
export const orchestraPlayer: BandPlayer = {
  start: (worldId, pans) => {
    audioBus.init();
    audioBus.resume();
    audioOrchestra.stop();
    audioOrchestra.start(worldId, pans);
  },
  stop: () => audioOrchestra.stop(),
  mix: (charges) => audioOrchestra.updateMix(charges.map((charge) => ({ charge }))),
  setFullness: (value, snap) => audioOrchestra.setFullness(value, snap),
  setResolved: (resolved) => audioOrchestra.setResolved(resolved),
  setLevel: (level, ms) => audioBus.setBusLevel(BAND_BUS, level, Math.max(MIN_LEVEL_MS, ms)),
  restoreLevel: () => audioBus.setBusLevel(BAND_BUS, 1, 0),
  setTravelling: (level, ms) => menuMusic.ensure(level * MENU_LEVELS.map, ms),
};

/** What the scene tells the music each frame about each place. */
export interface MusicPlace extends PlaceMusicState {
  readonly id: string;
  readonly x: number;
  readonly y: number;
}

export class MapBand {
  private _current: string | null = null;
  private _pending: string | null = null;
  private _fadeLeft = 0;
  private _lineup = 0;
  private _travelling: number | null = null;
  private _placeHeard = false;

  constructor(private readonly _player: BandPlayer = orchestraPlayer) {}

  /** The place whose band is playing now, if any. */
  get playing(): string | null {
    return this._current;
  }

  /** One frame: `enabled` false (the after-show sequence) silences everything. */
  update(dtMs: number, feet: Point, places: readonly MusicPlace[], enabled: boolean): void {
    const audible: Audible[] = [];
    const plans = new Map<string, BandPlan>();
    for (const place of enabled ? places : []) {
      const plan = bandPlan(place);
      if (!plan) continue;
      plans.set(place.id, plan);
      audible.push({ id: place.id, x: place.x, y: place.y, plan });
    }
    const chosen = chooseBand(feet, audible);
    const wanted = chosen?.id ?? null;
    this._placeHeard = placeIsHeard(this._placeHeard, chosen);
    const travel = travellingLevel(this._placeHeard, enabled);
    if (travellingChanged(this._travelling, travel)) {
      this._travelling = travel;
      this._player.setTravelling?.(travel, TRAVEL_FADE_MS);
    }
    if (wanted !== this._pending) {
      this._pending = wanted;
      this._fadeLeft = BAND_FADE_MS;
      if (this._current !== null) this._player.setLevel(0, BAND_FADE_MS);
    }
    if (this._pending !== this._current) {
      this._fadeLeft -= dtMs;
      if (this._current === null || this._fadeLeft <= 0) this._switchTo(this._pending, plans);
    }
    const plan = this._current ? plans.get(this._current) : undefined;
    if (!this._current || !plan || this._pending !== this._current) return;
    this._player.mix(seatCharges(plan, this._lineup));
    this._player.setLevel(chosen?.level ?? 0, BAND_FADE_MS / 2);
  }

  /** Stops every place band and gives the volume back (leaving the scene, or a break for an ad). The travelling theme plays on: the pickers and the next scene carry it. */
  stop(): void {
    if (this._current !== null || this._pending !== null) this._player.stop();
    this._player.restoreLevel();
    this._current = null;
    this._pending = null;
  }

  private _switchTo(id: string | null, plans: ReadonlyMap<string, BandPlan>): void {
    this._current = id;
    this._player.stop();
    const plan = id ? plans.get(id) : undefined;
    if (!id || !plan) return;
    const lineup = resolveScore(id).lineup.length;
    this._lineup = lineup;
    const pans = Array.from({ length: lineup }, (_, seat) =>
      lineup > 1 ? ((seat / (lineup - 1)) * 2 - 1) * PAN_SPREAD : 0,
    );
    this._player.setLevel(0, 0);
    this._player.start(id, pans);
    this._player.setResolved(plan.resolved);
    this._player.setFullness(plan.fullness, true);
  }
}
