/**
 * The band in layers (pure, unit-tested; docs/CARNIVAL_MUSIC_BUILD_2026-12-23.md). The band plays while the
 * player plays: every bar in which something is splashed brings one more layer in on the next bar line, and
 * when the splashing stops the extra layers leave within two or three bars, so the music plainly depends on
 * the player. Each wave cleared keeps one layer for the world (the floor), never the top ones. The lead (the
 * tune's own instrument, which the player is playing) and the seats held back come in at the burst.
 */

import { BOSS_PHASE_SHARES } from './music.data';
import { LAYERS } from './build.data';
import type { MusicMode } from './musicRules';

/** The accompaniment in line-up order: the first `cap` seats, without the lead. */
export function accompaniment(cap: number, lead: number): number[] {
  return Array.from({ length: Math.max(0, cap) }, (_, i) => i).filter((i) => i !== lead);
}

/** How many of the accompaniment each layer brings in, counted from the first (a last group smaller than the first is folded into the one before). */
export function layerEnds(count: number, sizes: readonly number[] = LAYERS.sizes): number[] {
  const ends: number[] = [];
  let at = 0;
  for (let i = 0; at < count; i++) {
    const size = sizes[Math.min(i, sizes.length - 1)] ?? 1;
    const next = Math.min(count, at + size);
    if (next - at < (sizes[0] ?? 1) && ends.length > 0) ends[ends.length - 1] = next;
    else ends.push(next);
    at = next;
  }
  return ends;
}

/** How many layers the baseline plays of `layers`: `share` of them rounded up, never the top one (at least one when there are two or more). */
export function baseLayers(layers: number, share: number): number {
  if (share <= 0 || layers <= 0) return 0;
  const most = Math.max(1, layers - 1);
  return Math.min(most, Math.ceil(layers * share), layers);
}

/** The kept layers (the floor), the layers playing, and how many bars have passed with no splash. */
export interface LiveState {
  readonly floor: number;
  readonly live: number;
  readonly idleBars: number;
}

export const LIVE_START: LiveState = { floor: 0, live: 0, idleBars: 0 };

/** A bar line: the bar just ended had `hits` splashes, the band has `layers` layers. */
export function barLine(s: LiveState, hits: number, layers: number): LiveState {
  if (hits > 0) {
    const grow = hits >= LAYERS.rushHits ? 2 : 1;
    return {
      floor: s.floor,
      live: Math.min(layers, Math.max(s.live, s.floor) + grow),
      idleBars: 0,
    };
  }
  const idleBars = s.idleBars + 1;
  const keep = LAYERS.keep[idleBars - 1] ?? 0;
  const above = Math.max(0, s.live - s.floor);
  return { floor: s.floor, live: s.floor + Math.floor(above * keep), idleBars };
}

/** The most layers the floor may keep: all but the top `liveOnly` (at least one). */
export function floorCap(layers: number): number {
  return Math.max(1, layers - LAYERS.liveOnly);
}

/** At least `n` layers kept for the world from now on (a wave cleared keeps one more; three singers more still). */
export function keepAtLeast(s: LiveState, n: number, layers: number): LiveState {
  const floor = Math.max(s.floor, Math.min(floorCap(layers), n));
  return { ...s, floor, live: Math.max(s.live, floor) };
}

/** The boss's arrangement, in layers, by the share of his health left: the opening layers, then more, then all. */
export function bossLayers(healthShare: number, layers: number): number {
  const [first, second] = BOSS_PHASE_SHARES;
  if (healthShare > first) return Math.min(LAYERS.bossOpening, layers);
  if (healthShare > second)
    return Math.min(
      layers,
      Math.max(LAYERS.bossOpening + 1, Math.ceil(layers * LAYERS.bossMidShare)),
    );
  return layers;
}

/** How many layers play: the kept and live band in play, the first layer in the calm before the boss, the boss's phases. */
export function layersFor(
  mode: MusicMode,
  s: LiveState,
  layers: number,
  bossShare: number,
  base = 0,
): number {
  switch (mode) {
    case 'calm':
      return Math.min(1, layers);
    case 'boss':
      return Math.max(bossLayers(bossShare, layers), Math.min(base, layers));
    case 'burst':
      return layers;
    default:
      return Math.min(layers, Math.max(s.floor, s.live, base));
  }
}

/** Which of the band's `total` seats play: the first `n` layers of `order`, the instruments that joined by being hit, everyone at the burst. */
export function layerMask(
  total: number,
  order: readonly number[],
  ends: readonly number[],
  n: number,
  extras: ReadonlySet<number>,
  burst: boolean,
): boolean[] {
  const upTo = n > 0 ? (ends[Math.min(n, ends.length) - 1] ?? 0) : 0;
  const on = new Set(order.slice(0, upTo));
  return Array.from({ length: total }, (_, i) => burst || on.has(i) || extras.has(i));
}
