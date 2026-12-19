import { describe, expect, it } from 'vitest';

import { pickObjective } from '../../src/scenes/concert/teach/objective';
import {
  NAG,
  nagKey,
  nagShows,
  tickNag,
  type NagClock,
  type NagInput,
} from '../../src/scenes/concert/teach/targetNag';

const base = (over: Partial<NagInput> = {}): NagInput => ({
  clock: { key: 'chair|chair|4', ms: NAG.afterMs },
  settled: false,
  otherHand: false,
  steering: true,
  ...over,
});

/** Runs the clock for `seconds` of 100 ms frames on one objective. */
function wait(
  key: string | null,
  seconds: number,
  from: NagClock = { key: null, ms: 0 },
): NagClock {
  let c = from;
  for (let i = 0; i <= seconds * 10; i++) c = tickNag(c, key, 100);
  return c;
}

describe('the hand that taps a target left unhit', () => {
  it('shows once the same objective has waited 5 s, never before', () => {
    expect(nagShows(base({ clock: wait('a', 4.8) }))).toBe(false);
    expect(nagShows(base({ clock: wait('a', 5.1) }))).toBe(true);
  });

  it('starts over when the objective changes (a purchase, a new instrument) or goes', () => {
    const c = wait('chair|chair|3', 6);
    expect(nagShows(base({ clock: c }))).toBe(true);
    expect(nagShows(base({ clock: tickNag(c, 'chair|chair|4', 100) }))).toBe(false);
    expect(tickNag(c, null, 100)).toEqual({ key: null, ms: 0 });
    expect(nagKey('chair', 'chair', 3)).not.toBe(nagKey('chair', 'chair', 4));
    expect(nagKey(null, null, 3)).toBeNull();
  });

  it('shows for any steering player: a thumb that never rests still sees it (the phone case that was missed)', () => {
    expect(nagShows(base({ steering: true }))).toBe(true);
  });

  it('never shows at the same time as the first-run hand, the thumb glove or the mouse coach', () => {
    expect(nagShows(base({ otherHand: true }))).toBe(false);
  });

  it('leaves a player who has never moved a pointer to the first-run teaching', () => {
    expect(nagShows(base({ steering: false }))).toBe(false);
  });

  it('comes later for an aim that sits on the target without hitting it', () => {
    expect(nagShows(base({ settled: true }))).toBe(false);
    expect(nagShows(base({ settled: true, clock: { key: 'a', ms: NAG.settledAfterMs } }))).toBe(
      true,
    );
  });

  it('is not for an empty clock', () => {
    expect(nagShows(base({ clock: { key: null, ms: 99_999 } }))).toBe(false);
  });
});

describe('regression: after the last chair, the third padlock needs a quiet instrument pointed at', () => {
  it('names a stopped (or slow) instrument as the objective once no chair or crate is left', () => {
    const obj = pickObjective({
      playMs: 90_000,
      popups: [],
      chair: null,
      prize: null,
      stopped: [
        { id: '3', x: 900, y: 200, radius: 50 },
        { id: '1', x: 300, y: 200, radius: 50 },
      ],
      from: { x: 320, y: 220 },
      keep: null,
    });
    expect(obj?.kind).toBe('instrument');
    expect(obj?.id).toBe('1');
    // And its wait runs on, however many chairs were bought: the old ring stopped after three.
    const clock = wait(nagKey(obj?.kind ?? null, obj?.id ?? null, 5), 5.1);
    expect(nagShows(base({ clock }))).toBe(true);
  });
});
