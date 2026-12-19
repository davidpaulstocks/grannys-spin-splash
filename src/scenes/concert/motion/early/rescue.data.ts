/**
 * The stall rescue (Poki desktop playtest, 2026-12-19: two players sat on four musicians for 30 s
 * or more, the coins rising too slowly to matter): in a new player's first minutes, when no purchase
 * has been made for a while, a treat musician is lobbed that pays a share of what the next
 * musician still lacks, so a stalled player always has something to hit that moves them on.
 */

import type { PopupSpec } from './early.data';

/** No purchase for this long (ms) and a rescue is due. */
export const RESCUE_STALL_MS = 20_000;
/** Rescues are thrown only in the Garden's first this many ms of play. */
export const RESCUE_UNTIL_MS = 180_000;
/** A rescue pays this share of the coins still missing for the next musician. */
export const RESCUE_GAP_SHARE = 0.4;
/** The rescue's flight: an easy, long-hanging lob with a big hit area, as the first pop-up. */
export const RESCUE_SPEC: PopupSpec = { atMs: 0, kind: 'lob', hitScale: 1.8, upS: 1.6, pace: 1 };
