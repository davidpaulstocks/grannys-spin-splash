/**
 * Sends guest stars: one every 160 to 220 s of play (the first at 200 s), through the Concert's
 * event scheduler so it never overlaps a weather front. A guest arrives under a spotlight, waits
 * six seconds to be booked (a second of water, or three taps), then plays a 15 s solo of Granny's
 * theme on its instrument with coins at 3x and the band a little quieter, bows and leaves its
 * signed photo; an Encore video keeps it 15 s more, once. Not booked, it shrugs and goes.
 */

import { audioBus } from '../../../audio/AudioBus';
import { audioOrchestra, BAND_BUS } from '../../../audio/AudioOrchestra';
import { metreOf } from '../../../audio/orchestra/metre';
import { SOLO_BAND_FADE_MS, SOLO_BAND_LEVEL } from '../../../audio/orchestra/guestSolo.data';
import { guestEncoreWatched, guestEvent } from '../../../systems/funnel';
import { saveManager } from '../../../systems/SaveManager';
import { loadPictures } from '../../../utils/onDemandArt';
import { askRewarded } from '../rewardedAsk';
import { rewardedPacer } from '../rewardedPacer';
import { rewardedOffersOpen } from '../gramophoneRules';
import { padlocksBroken } from '../concertState';
import type { ConcertKit } from '../concertKit.types';
import type { EventConductor } from '../events/eventConductor';
import { clockBeatPhase } from '../../game/lightShowRules';
import { removeGuestArt } from './guestArt';
import {
  GUEST_COIN_SCALE,
  GUEST_ENCORE_MS,
  GUEST_SLOT_MS,
  GUEST_SOLO_MS,
  GUESTS,
  guestPicturePath,
  guestPictureKey,
  type GuestDef,
} from './guest.data';
import { guestSpot } from './guestLayout';
import {
  GuestSchedule,
  GuestVisit,
  pickGuest,
  recordGuestMet,
  type GuestEvent,
} from './guestRules';
import { GuestStar } from './GuestStar';

const MS_PER_S = 1000;

/** Everything one guest on stage owns. */
interface Live {
  readonly def: GuestDef;
  readonly visit: GuestVisit;
  readonly star: GuestStar;
}

export class GuestDirector {
  private readonly _schedule: GuestSchedule;
  private _live: Live | null = null;
  private _loading = false;
  private _asking = false;
  private _bpm: number;

  public constructor(
    private readonly _kit: ConcertKit,
    private readonly _placeId: string,
    private readonly _conductor: EventConductor,
    bpm: number,
    private readonly _rng: () => number = Math.random,
  ) {
    this._schedule = new GuestSchedule(_rng);
    this._bpm = bpm;
    _kit.guests.onWater = (ms) => this._live?.visit.addWater(ms);
    _kit.guests.onTap = () => this._live?.visit.tap();
    _kit.scene.events.once('shutdown', () => this._destroy());
  }

  /** The guest on stage, or null (dev tools). */
  public get liveId(): string | null {
    return this._live?.def.id ?? null;
  }

  /** The phase the visit is in, or null (dev tools). */
  public get phase(): string | null {
    return this._live?.visit.phase ?? null;
  }

  /** One frame: `playMs` is the Concert's play clock, `menaceOut` says a thief or Dry-ling is on stage. */
  public update(deltaMs: number, playMs: number, live: boolean, menaceOut: boolean): void {
    if (!this._live) {
      if (!live || this._loading || !this._schedule.isDue(playMs)) return;
      const query = { kind: 'guestStar', menaceOut } as const;
      if (menaceOut || !this._conductor.register(playMs, query, GUEST_SLOT_MS)) return;
      this._schedule.arrived(playMs);
      this._start(pickGuest(this._placeId, saveManager.load().guestsMet ?? [], this._rng));
      return;
    }
    if (!live) return;
    const current = this._live;
    for (const event of current.visit.advance(deltaMs)) this._on(event, current);
    if (!this._live) return;
    const wantEncore = current.visit.encoreOffer;
    if (!wantEncore && !this._asking) rewardedPacer.release('guest');
    current.star.showEncore(
      wantEncore &&
        !this._asking &&
        rewardedOffersOpen(padlocksBroken(saveManager.load())) &&
        rewardedPacer.tryClaim('guest'),
    );
    const beat = audioOrchestra.beatPhase();
    current.star.update(beat > 0 ? beat : clockBeatPhase(playMs, this._bpm));
  }

  /** Dev tools: a guest (`id`, or the next unseen one) arrives now, whatever the schedule says. */
  public force(id?: string): boolean {
    if (this._live || this._loading) return false;
    const def = GUESTS.find((g) => g.id === id) ?? GUESTS[0];
    if (!def) return false;
    this._conductor.end();
    this._start(def);
    return true;
  }

  private _start(def: GuestDef): void {
    this._loading = true;
    loadPictures(
      this._kit.scene,
      [{ key: guestPictureKey(def), path: guestPicturePath(def) }],
      () => {
        this._loading = false;
        if (!this._kit.scene.sys.isActive()) return;
        const star = new GuestStar(this._kit.scene, def, guestSpot(), () => void this._encore());
        this._live = { def, visit: new GuestVisit(), star };
        this._kit.guests.target = star.centre;
        guestEvent(def.id, 'start');
        star.arrive();
        audioOrchestra.accent('powerup');
      },
    );
  }

  private _on(event: GuestEvent, live: Live): void {
    const { star, def } = live;
    if (event === 'booked') {
      guestEvent(def.id, 'booked');
      star.startSolo();
      this._kit.pay.coinScale = GUEST_COIN_SCALE;
      audioBus.setBusLevel(BAND_BUS, SOLO_BAND_LEVEL, SOLO_BAND_FADE_MS);
      audioOrchestra.guestSolo(def.id, this._soloSteps(GUEST_SOLO_MS));
      audioOrchestra.accent('cheer');
    } else if (event === 'soloEnd') {
      this._endSolo();
      star.bow();
      star.flyPhoto();
      saveManager.save(recordGuestMet(saveManager.load(), def.id));
    } else if (event === 'left') {
      this._kit.guests.target = null;
      star.leave(() => this._clear());
    }
    if (live.visit.phase === 'shrug') {
      this._kit.guests.target = null;
      star.shrug();
    }
  }

  private _endSolo(): void {
    this._kit.pay.coinScale = 1;
    audioBus.setBusLevel(BAND_BUS, 1, SOLO_BAND_FADE_MS);
  }

  /** Steps of the band's clock a solo of `ms` lasts. */
  private _soloSteps(ms: number): number {
    const score = audioOrchestra.activeScore();
    return Math.ceil(ms / MS_PER_S / metreOf(score, score.bpm).stepSeconds);
  }

  private async _encore(): Promise<void> {
    const live = this._live;
    if (!live || this._asking || !live.visit.encoreOffer) return;
    if (!rewardedOffersOpen(padlocksBroken(saveManager.load()))) return;
    if (!rewardedPacer.holds('guest')) return;
    this._asking = true;
    live.star.showEncore(false);
    const left = live.visit.soloLeftMs;
    const watched = await askRewarded(this._kit.scene, 'guestEncore');
    this._asking = false;
    rewardedPacer.release('guest');
    if (!watched || this._live !== live || !live.visit.encore()) return;
    guestEncoreWatched();
    audioOrchestra.guestSolo(live.def.id, this._soloSteps(GUEST_ENCORE_MS), left);
  }

  private _clear(): void {
    rewardedPacer.release('guest');
    this._live?.star.destroy();
    this._live = null;
    this._conductor.end('guestStar');
  }

  private _destroy(): void {
    rewardedPacer.release('guest');
    if (this._live) this._endSolo();
    this._live?.star.destroy();
    this._live = null;
    removeGuestArt(this._kit.scene);
  }
}
