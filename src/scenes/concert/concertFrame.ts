/** What the Concert does each frame outside the scene's own wiring, and the plain state the scene and its helpers share. */

import { audioOrchestra } from '../../audio/AudioOrchestra';
import { MAX_SPINNER_SPEED } from '../../entities/spinner/spinner.data';
import { formatCount } from '../../utils/formatCount';
import { clockBeatPhase } from '../game/lightShowRules';
import { updateBand } from '../show/showFrame';
import { meanCharge } from '../show/showRules';
import type { ConcertBank } from './ConcertBank';
import type { ConcertKit } from './concertKit.types';
import { TANK_REFILL_BELOW } from './concertPlay.data';
import { frenzyDue, roundArc, seatCharges } from './concertPlayRules';
import { setTextSafe } from '../../utils/safeText';

/** A running Concert. Poki's start and stop go through `startPlay` / `stopPlay` on this (`live`). */
export interface ConcertRun {
  readonly placeId: string;
  readonly totalSeats: number;
  /** The band's tempo, for keeping the beat when no sound runs. */
  readonly bpm: number;
  padlocks: number;
  /** The first input has happened. */
  started: boolean;
  /** Poki has been told gameplay is live; and whether it was when the scene was paused. */
  live: boolean;
  wasLive: boolean;
  leaving: boolean;
  /** While a purchase pours, the number the counter shows (null: the bank's own). */
  counterOverride: number | null;
  /** The scene time the last Splash Frenzy began, or -Infinity. */
  lastFrenzyAt: number;
  /** Musicians the waiting padlock forgives on top of the newcomer's own (set by mercy/ConcertMercy each frame). */
  mercyForgive: number;
  /** The waiting padlock's band has been playing long enough (mercy/sustain): it counts as full. */
  mercyPlayingOk: boolean;
}

/** A Concert about to open. */
export function newConcertRun(
  placeId: string,
  totalSeats: number,
  bpm: number,
  padlocks: number,
): ConcertRun {
  return {
    placeId,
    totalSeats,
    bpm,
    padlocks,
    started: false,
    live: false,
    wasLive: false,
    leaving: false,
    counterOverride: null,
    lastFrenzyAt: -Infinity,
    mercyForgive: 0,
    mercyPlayingOk: false,
  };
}

/** The Concert is always in play: there is no count-in, no wave and no end. */
const ALWAYS_PLAYING = { started: true, firstShow: false, phase: 'play' } as const;

/** A full band: a short Splash Frenzy, at most one in every gap. */
export function onFullBand(kit: ConcertKit, run: ConcertRun, time: number): void {
  if (!frenzyDue(kit.wall.spinners.length, time, run.lastFrenzyAt, kit.frenzy.active)) return;
  run.lastFrenzyAt = time;
  kit.frenzy.start();
}

/** One frame of the Concert: the band, the water, the pay clock, the music and the bank. */
export function runConcertFrame(
  kit: ConcertKit,
  run: ConcertRun,
  bank: ConcertBank,
  time: number,
  delta: number,
): void {
  const band = kit.wall.spinners;
  updateBand(kit, ALWAYS_PLAYING, time, delta);
  kit.meter.update(band.map((s) => ({ state: s.playingState })));
  const charges = kit.wall.charges(MAX_SPINNER_SPEED);
  audioOrchestra.updateMix(seatCharges(charges, run.totalSeats).map((charge) => ({ charge })));
  audioOrchestra.setRoundProgress(roundArc(band.length, run.totalSeats));
  if (kit.cannon.tank < kit.cannon.capacity * TANK_REFILL_BELOW) kit.cannon.refillInstantly();
  // The water flows from the first frame, before any input.
  kit.fire.update(time, true, false);
  kit.music.react(time, band, kit.frenzy.active);
  kit.lights.update(time, kit.frenzy.active);
  kit.collisions.update();
  kit.frenzy.updateWindow(time);
  kit.pay.update(time, delta);
  kit.fx.update(time, true);
  const heard = audioOrchestra.beatPhase();
  kit.leader?.update(heard > 0 ? heard : clockBeatPhase(time, run.bpm));
  // Nobody arrives by themselves yet (the Concert's own schedule is B8); one summoned is played in full.
  kit.drylings.update({
    time,
    delta,
    act: run.padlocks,
    actMs: 0,
    progress: 0,
    acting: false,
  });
  kit.menace.update(
    time,
    delta,
    [...kit.drylings.menaceSources, ...kit.visitors.menaceSources],
    true,
  );
  kit.visitors.update(time, delta, false);
  kit.juice.update(time);
  kit.helpers.update(delta, true);
  kit.bloom?.update(time, delta, meanCharge(charges), run.padlocks);
  bank.tick(delta);
  const shown = formatCount(
    run.counterOverride ?? Math.floor(bank.shown(kit.pay.displayedCoins(time))),
  );
  setTextSafe(kit.counter, shown);
}
