/**
 * The funnel: a handful of named moments reported to Poki (`PokiSDK.measure`),
 * so its dashboard shows where players stop: which gig they start and do not
 * pass, whether they buy a first blaster, whether they try one.
 *
 * Lesson from the owner's earlier game: Poki never forgets an event name and
 * stops building funnels once there are too many, so every name here comes
 * from a short fixed list. The Garden's eight gigs are named one by one (the
 * first minutes are where players are lost); every later world is one bucket.
 */

import * as poki from '../poki';
import { measureTagged, reportExperiments } from './experiments';

/** Worlds reported by name; everything after them is "later". */
const NAMED_WORLDS = ['workshop', 'kitchen', 'funfair', 'disco'];
const FIRST_WORLD = 'garden';
/** Blaster purchases reported one by one; after these, "later". */
const NAMED_PURCHASES = ['first', 'second', 'third'];

/** The bucket a gig is reported under: "garden-3", "kitchen", "later". */
export function gigBucket(worldId: string, gig: number): string {
  if (worldId === FIRST_WORLD) return `${FIRST_WORLD}-${gig + 1}`;
  return NAMED_WORLDS.includes(worldId) ? worldId : 'later';
}

/** The bucket a blaster purchase is reported under, by how many have now been bought. */
export function purchaseBucket(bought: number): string {
  return NAMED_PURCHASES[bought - 1] ?? 'later';
}

/** A gig began (GO). */
export function gigStarted(worldId: string, gig: number): void {
  poki.measure('gig', gigBucket(worldId, gig), 'start');
}

/** A gig ended: passed with at least one star, or not. */
export function gigEnded(worldId: string, gig: number, passed: boolean): void {
  // Poki's Game Events page counts the actions `start`, `complete` and `fail`: a passed gig was
  // reported as `pass` until 2026-12-08 and its Completed column stayed empty.
  poki.measure('gig', gigBucket(worldId, gig), passed ? 'complete' : 'fail');
}

/** A blaster was bought with coins; `bought` counts purchases so far, this one included. */
export function blasterBought(bought: number): void {
  poki.measure('blaster', purchaseBucket(bought), 'bought');
}

/** A rewarded video was watched to try a blaster. */
export function blasterTried(): void {
  poki.measure('blaster', 'trial', 'watched');
}

/** The bubble carrying the next blaster was set off in a gig, and whether the player caught it. */
export function blasterTaste(caught: boolean): void {
  poki.measure('blaster', 'taste', caught ? 'caught' : 'missed');
}

/** The whole band was playing at once and the gig was won there and then (`FULL_BAND_WINS`). */
export function fullBandWon(worldId: string, gig: number): void {
  poki.measure('band', gigBucket(worldId, gig), 'full');
}

/** The first four places of the journey are reported by name; every other place is one bucket. */
const NAMED_PLACES = ['garden', 'kitchen', 'workshop', 'toyshop'];
/** The Grand Finale has its own bucket. */
const FINALE_PLACE = 'finale';

/** The bucket a place is reported under: its own name for the first four, "finale", else "later". */
export function placeBucket(placeId: string): string {
  if (placeId === FINALE_PLACE) return FINALE_PLACE;
  return NAMED_PLACES.includes(placeId) ? placeId : 'later';
}

/** The bucket an act is reported under: "garden-1", "later-3" (acts count from 1). */
export function actBucket(placeId: string, act: number): string {
  return `${placeBucket(placeId)}-${Math.min(3, Math.max(1, Math.floor(act)))}`;
}

/** A show began (GO): `show/<place bucket>/start`. */
export function showStarted(placeId: string): void {
  poki.measure('show', placeBucket(placeId), 'start');
}

/** A show ended: all three acts played (`complete`) or the water ran out first (`fail`). */
export function showEnded(placeId: string, completed: boolean): void {
  poki.measure('show', placeBucket(placeId), completed ? 'complete' : 'fail');
}

/** The end card said "Almost!": the show ended without passing the place (it was also reported as a `fail`). */
export function almostShown(placeId: string): void {
  poki.measure('almost', placeBucket(placeId), 'complete');
}

/** The play of act `act` (1 to 3) began: `act/<place bucket>-<n>/start`. */
export function actStarted(placeId: string, act: number): void {
  poki.measure('act', actBucket(placeId, act), 'start');
}

/** Act `act` (1 to 3) of a show was completed: its star filled. */
export function actCompleted(placeId: string, act: number): void {
  poki.measure('act', actBucket(placeId, act), 'complete');
}

/** The water ran out in act `act` (1 to 3). */
export function actFailed(placeId: string, act: number): void {
  poki.measure('act', actBucket(placeId, act), 'fail');
}

/** A bandleader was rescued: the place was restored with all three acts, for the first time. */
export function leaderRescued(): void {
  poki.measure('leader', 'rescued', 'complete');
}

/** A Dry-ling (`small` or `boss`) arrived on stage. */
export function drylingArrived(kind: 'small' | 'boss'): void {
  poki.measure('dryling', kind, 'start');
}

/** A Dry-ling (`small` or `boss`) was soaked away. */
export function drylingSoaked(kind: 'small' | 'boss'): void {
  poki.measure('dryling', kind, 'complete');
}

/** A place on the map was restored for the first time: `place/<id>/restored`. */
export function placeRestored(placeId: string): void {
  poki.measure('place', placeId, 'restored');
}

/** The map was opened: `map/map/open`. */
export function mapOpened(): void {
  poki.measure('map', 'map', 'open');
}

/** A restored place's chest was opened: it held a blaster or, when every blaster is owned, coins. */
export function chestOpened(placeId: string, kind: 'blaster' | 'coins'): void {
  poki.measure('chest', placeId, kind);
}

/** The rewarded video for a show's Encore was watched. */
export function encoreWatched(): void {
  poki.measure('encore', 'watched', 'complete');
}

/** A MAX pressure surge began: `pressure/max/start`. */
export function surgeStarted(): void {
  poki.measure('pressure', 'max', 'start');
}

/** Which control a show was played with, once: `control/<dial|wall|button>/<fire|nofire>`. */
export function controlUsed(how: 'wall' | 'button', fired: boolean): void {
  poki.measure('control', how, fired ? 'fire' : 'nofire');
}

/** A show began with this many helpers (rescued bandleaders throwing water): `helpers/<0..6>/start`. */
export function helpersStarted(count: number): void {
  poki.measure('helpers', String(Math.min(6, Math.max(0, count))), 'start');
}

/** The aim swept across a visitor and it linked the chain, once a show: `sweep/<chain length 2..8>/start`. */
export function sweepStarted(chain: number): void {
  poki.measure('sweep', String(Math.min(8, Math.max(2, chain))), 'start');
}

/** The session's first press, by seconds since the scene's first frame: `first/press/<lt2|lt5|lt10|gt10>`. */
export function firstPressed(bucket: string): void {
  poki.measure('first', 'press', bucket);
  measureTagged('first-press', bucket);
}

/** The session's first coin: `first/coin/<lt3|lt6|lt10|gt10>`. */
export function firstCoined(bucket: string): void {
  poki.measure('first', 'coin', bucket);
  measureTagged('first-coin', bucket);
}

/** Live play time reached a minute mark (1, 2, 3, 5 or 10): `minute/<n>/complete`. */
export function minuteReached(minute: number): void {
  poki.measure('minute', String(minute), 'complete');
  measureTagged('minute', String(minute));
}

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
