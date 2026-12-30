/**
 * The bunch (WP8): every 8 to 10 s of a lively wave one tight crowd of five to seven arrives together and, once wholly in view,
 * stands still for a second so a splash can find all of it. `WaveFlow` arms a bunch when it throws one; `formed` (formations.ts)
 * puts the next creatures of that frame into one crowd; this file keeps the crowd, holds it still and counts it. Nothing is drawn.
 */

import { TEST_LINKS_ENABLED } from '../../../systems/testSave';
import type { CarnivalTarget } from '../CarnivalTarget';
import { setPosted } from '../launchers/payloads/creatureHold';
import type { Formation } from './formationRules';
import { BUNCH } from './thin.data';
import { setVisibleInOpen, visibleRaw } from './thinView';

interface Armed {
  skip: number;
  left: number;
  size: number;
}

interface Crowd {
  readonly members: CarnivalTarget[];
  ageMs: number;
  /** Ms left of the stand-still; null until the crowd is wholly in view. */
  holdLeftMs: number | null;
}

/** Ms of lively play since the last bunch, kept across waves so a short wave does not skip one; and how many have come. */
const clock = { sinceMs: 0, n: 0 };

let armed: Armed | null = null;
let crowds: Crowd[] = [];
/** The counts the tests and the measuring tool read. */
export const bunchLedger = { thrown: 0, shown: 0 };

/** Advances the bunch clock by `dtMs` of a wave's run. */
export function tickBunchClock(dtMs: number): void {
  clock.sinceMs += dtMs;
}

/** The bunch clock: ms since the last bunch and how many have come (the next gap is by `n`). */
export function bunchClock(): Readonly<typeof clock> {
  return clock;
}

/** Arms a bunch of `size`: the next `skip` spawns this frame are ordinary, the `size` after them are the bunch. */
export function armBunch(skip: number, size: number): void {
  armed = { skip, left: size, size };
  bunchLedger.thrown++;
  clock.sinceMs = 0;
  clock.n++;
}

/** Called once per spawn: what part of a bunch is this one (null: none). */
export function takeBunchSlot(): 'first' | 'member' | null {
  if (!armed) return null;
  if (armed.skip > 0) {
    armed.skip--;
    return null;
  }
  const first = armed.left === armed.size;
  if (--armed.left <= 0) armed = null;
  return first ? 'first' : 'member';
}

/** The formation a bunch's creatures form (a tight crowd, `size` of them). */
export function bunchFormation(size: number): Formation {
  return { shape: 'cluster', size, spacing: BUNCH.spacing };
}

/** The size of the bunch being thrown now (0 when none; read before `takeBunchSlot` consumes the last). */
export function armedSize(): number {
  return armed?.size ?? 0;
}

/** Remembers `t` as part of the bunch being formed (`first` starts a new crowd). */
export function noteBunchMember(t: CarnivalTarget, first: boolean): void {
  if (first || crowds.length === 0) crowds.push({ members: [], ageMs: 0, holdLeftMs: null });
  crowds[crowds.length - 1]?.members.push(t);
}

function live(c: Crowd): CarnivalTarget[] {
  return c.members.filter((t) => t.alive && t.state === 'live');
}

/** Whether `t` stands wholly in view (its body inside the screen). */
export function inView(t: CarnivalTarget, w: number, h: number): boolean {
  const half = t.size / 2;
  return t.x - half >= 0 && t.x + half <= w && t.y - half >= 0 && t.y + half <= h;
}

/** Releases the hold on a crowd's members. */
function release(c: Crowd): void {
  for (const t of c.members) setPosted(t, false);
}

/**
 * Each frame, after the spawns: drops a bunch's arming that nothing used, holds a crowd still once it is wholly in view and lets it go
 * after `holdMs`, and forgets crowds that are gone. A crowd of thrown (arcing) creatures is counted but never held: it is in flight.
 */
export function tickBunch(w: number, h: number, dtMs: number): void {
  armed = null;
  const next: Crowd[] = [];
  for (const c of crowds) {
    c.ageMs += dtMs;
    const l = live(c);
    if (c.holdLeftMs === null) {
      const ready = l.length >= 2 && l.every((t) => inView(t, w, h));
      if (ready) {
        c.holdLeftMs = BUNCH.holdMs;
        bunchLedger.shown++;
        if (l.every((t) => t.def.behaviour !== 'arc')) for (const t of l) setPosted(t, true);
      } else if (l.length < 2 || c.ageMs > BUNCH.readyTimeoutMs) {
        release(c);
        continue;
      }
    } else {
      c.holdLeftMs -= dtMs;
      if (c.holdLeftMs <= 0 || l.length < 2) {
        release(c);
        continue;
      }
    }
    next.push(c);
  }
  crowds = next;
}

/** Forgets everything (a restart, the tests). */
export function resetBunches(): void {
  for (const c of crowds) release(c);
  crowds = [];
  armed = null;
  bunchLedger.thrown = bunchLedger.shown = 0;
  clock.sinceMs = clock.n = 0;
  setVisibleInOpen(null);
}

if (TEST_LINKS_ENABLED && typeof window !== 'undefined')
  (window as unknown as { __wp8?: unknown }).__wp8 = {
    bunchLedger,
    visible: visibleRaw,
  };
