/** The Concert's funnel events (reported to Poki through `measure`; short fixed names). */

import * as poki from '../poki';
import { reportExperiments } from './experiments';
import { actBucket, placeBucket, purchaseBucket } from './funnel';

/** What can be bought in the Concert, reported by kind. */
export type ConcertBuyKind = 'seat' | 'blaster';

/** The bucket of the nth purchase of one kind in a session (1 is the first): first, second, third, later. */
export function buyBucket(nth: number): string {
  return purchaseBucket(nth);
}

/** A Concert opened: `concert/<place bucket>/start`. */
export function concertStarted(placeId: string): void {
  reportExperiments();
  poki.measure('concert', placeBucket(placeId), 'start');
}

/** The nth purchase of `kind` this session: `buy/<seat|blaster>/<first|second|third|later>`. */
export function concertBought(kind: ConcertBuyKind, nth: number): void {
  poki.measure('buy', kind, buyBucket(nth));
}

/** The tour bus left `placeId` for the next place: `bus/<from bucket>/complete`. */
export function busCompleted(fromPlaceId: string): void {
  poki.measure('bus', placeBucket(fromPlaceId), 'complete');
}
/** A padlock (1 to 3) of a place's Concert was broken: `padlock/<place bucket>-<n>/complete`. */
export function padlockBroken(placeId: string, padlock: number): void {
  poki.measure('padlock', actBucket(placeId, padlock), 'complete');
}

/** The tour bus left a place for the next: `bus/<from bucket>/complete`. */
export function busRode(fromPlaceId: string): void {
  poki.measure('bus', placeBucket(fromPlaceId), 'complete');
}

/** The place-complete beat played for `placeId`: `place/<bucket>/complete`. */
export function placeCompleted(placeId: string): void {
  poki.measure('place', placeBucket(placeId), 'complete');
}

/** A press cut the ride after `fromPlaceId` short: `bus/<from bucket>/skip`. */
export function busSkipped(fromPlaceId: string): void {
  poki.measure('bus', placeBucket(fromPlaceId), 'skip');
}

/** A big prize on the prize path was opened: `prize/<step>/complete`. */
export function prizeOpened(step: number): void {
  poki.measure('prize', String(step), 'complete');
}

/** The nth prize (5 steps each) bucket for the dashboard: "1" to "10", then "later". */
const PRIZE_BUCKETS = 10;
const PRIZE_EVERY_STEPS = 5;

/** A prize was claimed from its Gold Record: `prize/<1..10|later>/claimed`. */
export function prizeClaimed(step: number): void {
  const nth = Math.round(step / PRIZE_EVERY_STEPS);
  poki.measure('prize', nth <= PRIZE_BUCKETS ? String(nth) : 'later', 'claimed');
}

/** The rarity a Gold Record ended on: `prize/rarity/<common|rare|epic|legendary>`. */
export function prizeRarity(rarity: string): void {
  poki.measure('prize', 'rarity', rarity);
}

/** A rewarded offer was seen (`visible`) or tapped (`interact`): `rewarded/<gramophone|item>/<visible|interact>`. */
export function rewardedOffered(
  what: 'gramophone' | 'item' | 'guestEncore',
  step: 'visible' | 'interact',
): void {
  poki.measure('rewarded', what, step);
}

/** A rewarded video was watched in the Concert: `rewarded/<gramophone|item>/complete`. */
export function rewardedWatched(what: 'gramophone' | 'item' | 'guestEncore'): void {
  poki.measure('rewarded', what, 'complete');
}

/** The Concert's weather front names in the funnel. */
export type WeatherFunnelKind = 'rain' | 'rainbow' | 'heatwave' | 'goldenHour';

/** A weather front began: `weather/<rain|rainbow|heat|gold>/start`. */
export function weatherStarted(kind: WeatherFunnelKind): void {
  const name = kind === 'heatwave' ? 'heat' : kind === 'goldenHour' ? 'gold' : kind;
  poki.measure('weather', name, 'start');
}

const variantsSeen = new Set<string>();

/** A musician became `kind` for the first time this session: `variant/<shiny|wet|rainbow|gold>/first`. */
export function variantFirst(kind: string): void {
  if (variantsSeen.has(kind)) return;
  variantsSeen.add(kind);
  poki.measure('variant', kind, 'first');
}

/** A water paint was picked from the picker: `paint/<id>/select`. */
export function paintSelected(id: string): void {
  poki.measure('paint', id, 'select');
}

/** A rung of the new player's surprise ladder arrived: `surprise/<n>/start`. */
export function surpriseStarted(rung: number): void {
  poki.measure('surprise', String(rung), 'start');
}

/** Whether sound is on ten seconds into live play, once a session: `exp/sound/<on|off>`. */
export function soundMeasured(on: boolean): void {
  poki.measure('exp', 'sound', on ? 'on' : 'off');
}

/** A guest star: it arrived (`start`), was booked and played its solo (`booked`), or its Encore video was watched (`guest/encore/watched`). */
export function guestEvent(id: string, step: 'start' | 'booked'): void {
  poki.measure('guest', id, step);
}

/** A guest's Encore video was watched. */
export function guestEncoreWatched(): void {
  poki.measure('guest', 'encore', 'watched');
}

/** A wall enemy (a dirt splat, bloomers, or a place's own thief or blocker): `enemy/<kind>/start` when it arrives, `enemy/<kind>/complete` when water clears it. */
export function enemyEvent(kind: string, step: 'start' | 'complete'): void {
  poki.measure('enemy', kind, step);
}

/** A kind of fairground motion (sway, bob, orbit, conveyor, pop) was on a Concert wall, once a show: `motion/<kind>/start`. */
export function motionStarted(kind: string): void {
  poki.measure('motion', kind, 'start');
}

/** The blast's skill moments, each reported once a Concert: `verb/chain/<3|5|8|12>`, `verb/perfect`, `verb/bullseye`. */
export function verbMoment(kind: 'chain' | 'perfect' | 'bullseye', n = 0): void {
  if (kind === 'chain') poki.measure('verb', 'chain', String(n));
  else poki.measure('verb', kind, 'start');
}
