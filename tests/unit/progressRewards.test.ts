import { describe, expect, it } from 'vitest';

import { HOARD_PARTS, SPILL } from '../../src/scenes/carnival/progress/hoard/hoard.data';
import {
  archSpots,
  hoardParts,
  hoardSpots,
  lidState,
  linkGold,
  linksSnapped,
  pieceAt,
  spillKind,
  spillOwed,
  spillPhase,
  spillPieces,
} from '../../src/scenes/carnival/progress/hoard/hoardRules';
import {
  CARD_CUES,
  bandFaces,
  stampScale,
  starSpot,
} from '../../src/scenes/carnival/progress/card/cardRules';
import { resolveProgressArm } from '../../src/scenes/carnival/progress/progressArm';
import {
  StickerQueue,
  stageBusy,
  stickerSpot,
  wordLetters,
} from '../../src/scenes/carnival/progress/stickers/stickerRules';
import { STICKER, STICKERS } from '../../src/scenes/carnival/progress/stickers/stickers.data';
import { cuesInsideBeats, totalMs } from '../../src/scenes/carnival/win/beatRules';
import { WIN_BEATS, WIN_CAP_MS } from '../../src/scenes/carnival/win/win.data';
import { milestone, milestoneListeners, onMilestone } from '../../src/systems/milestones';

describe('the villain hoard pays in three known parts', () => {
  it('sums to the whole of his gold, to the coin', () => {
    for (const total of [0, 1, 2, 7, 99, 1000, 12345, 987654321, 1e12 + 3]) {
      const [a, b, c] = hoardParts(total);
      expect(a + b + c).toBe(Math.floor(total));
      expect(a).toBe(b);
      expect(c).toBeGreaterThanOrEqual(0);
    }
    expect(hoardParts(1000)).toEqual([150, 150, 700]);
  });

  it('snaps the first link at two thirds and the second at one third, and never unsnaps', () => {
    expect(linksSnapped(1)).toBe(0);
    expect(linksSnapped(0.7)).toBe(0);
    expect(linksSnapped(2 / 3)).toBe(1);
    expect(linksSnapped(0.5)).toBe(1);
    expect(linksSnapped(1 / 3)).toBe(2);
    expect(linksSnapped(0)).toBe(2);
    // A rematch that gives him health back never mends a link.
    expect(linksSnapped(0.9, 2)).toBe(2);
    expect(HOARD_PARTS.linksAt).toEqual([2 / 3, 1 / 3]);
  });

  it('owes the spill whatever the links have not paid, at the gold due at his fall', () => {
    const total = 4321;
    const paid = linkGold(total) * 2;
    expect(paid + spillOwed(total, paid)).toBe(total);
    // A launcher bought mid-fight raises his gold: the sum is still the gold due at the fall.
    expect(linkGold(1000) * 2 + spillOwed(1500, linkGold(1000) * 2)).toBe(1500);
    expect(spillOwed(10, 50)).toBe(0);
  });

  it('splits the spill into whole pieces that sum exactly, bags first', () => {
    for (const gold of [1, 5, 11, 12, 13, 100, 7777, 123456789]) {
      for (const n of [SPILL.pieces, SPILL.piecesLow]) {
        const pieces = spillPieces(gold, n);
        expect(pieces.reduce((s, p) => s + p.gold, 0)).toBe(gold);
        expect(pieces.length).toBe(Math.min(n, gold));
        for (const p of pieces) expect(p.gold).toBeGreaterThan(0);
      }
    }
    expect(spillPieces(0, 12)).toEqual([]);
    const big = spillPieces(12000, 12);
    expect(big[0]?.kind).toBe('bag');
    expect(big[0]?.gold ?? 0).toBeGreaterThan(big[11]?.gold ?? 0);
    expect(spillKind(2)).toBe('bar');
    expect(spillKind(7)).toBe('coin');
  });

  it('plays the spill inside the 2.6 s the villain takes to fall', () => {
    expect(spillPhase(0)).toBe('wait');
    expect(spillPhase(SPILL.dropAtMs)).toBe('drop');
    expect(spillPhase(SPILL.landAtMs + 10)).toBe('open');
    expect(spillPhase(1000)).toBe('hang');
    expect(spillPhase(SPILL.collectAtMs)).toBe('collect');
    expect(SPILL.collectAtMs + SPILL.fadeMs).toBeLessThanOrEqual(2600);
    expect(spillPhase(2600)).toBe('done');
    expect(lidState(SPILL.landAtMs)).toBe(0);
    expect(lidState(SPILL.landAtMs + SPILL.lidMs)).toBe(4);
    expect(lidState(SPILL.landAtMs + SPILL.lidMs * 0.6, true)).toBe(4);
  });

  it('hangs the pieces round the chest and catches a splash near one', () => {
    const spots = archSpots(12, { x: 640, y: 400 }, 150);
    expect(spots).toHaveLength(12);
    for (const s of spots) expect(s.y).toBeLessThanOrEqual(400 + 1);
    const first = spots[0] ?? { x: 0, y: 0 };
    expect(pieceAt(first.x + 10, first.y, spots, SPILL.catchPx)).toBe(0);
    expect(pieceAt(-500, -500, spots, SPILL.catchPx)).toBe(-1);
    expect(pieceAt(first.x, first.y, [null, ...spots.slice(1)], 5)).toBe(-1);
  });

  it('stands the chest at the bar end and the links at its thirds, both ways up', () => {
    for (const v of [
      { left: 0, right: 1280, top: 0, portrait: false },
      { left: 0, right: 720, top: 0, portrait: true },
    ]) {
      const s = hoardSpots(v);
      expect(s.chest.x).toBeLessThan(s.barLeft);
      expect(s.links[0].x).toBeCloseTo(s.barLeft + (s.barW * 2) / 3);
      expect(s.links[1].x).toBeCloseTo(s.barLeft + s.barW / 3);
      expect(s.chest.x).toBeGreaterThan(v.left);
    }
  });
});

describe('stickers', () => {
  it('shows one at a time, with gaps, and drops one that waited too long', () => {
    const q = new StickerQueue();
    q.offer('stone', 0);
    q.offer('heart', 0);
    expect(q.take(0, false)).toBe('heart');
    expect(q.take(100, false)).toBeNull();
    expect(q.take(STICKER.gapMs, false)).toBe('stone');
    q.offer('nice', 10000);
    expect(q.take(10000, true)).toBeNull();
    expect(q.take(10000 + STICKERS.nice.waitMs + 1, false)).toBeNull();
    expect(q.waiting).toBe(0);
  });

  it('keeps praise further apart than other stickers', () => {
    const q = new StickerQueue();
    q.offer('nice', 0);
    expect(q.take(0, false)).toBe('nice');
    q.offer('chain', STICKER.gapMs);
    expect(q.take(STICKER.gapMs, false)).toBeNull();
    q.offer('chain', STICKER.praiseGapMs - 100);
    expect(q.take(STICKER.praiseGapMs, false)).toBe('chain');
  });

  it('lets a clean wave stand in for its stone, never both', () => {
    const q = new StickerQueue();
    q.offer('stone', 0);
    q.offer('wow', 0);
    q.offer('stone', 0);
    expect(q.waiting).toBe(1);
    expect(q.take(0, false)).toBe('wow');
  });

  it('never begins while the stage is taken, in a world first seconds, or just after a chain counter', () => {
    const free = {
      worldMs: 10000,
      sinceLinkMs: 10000,
      moment: false,
      warning: false,
      unlock: false,
      showing: false,
    };
    expect(stageBusy(free)).toBe(false);
    for (const k of ['moment', 'warning', 'unlock', 'showing'] as const)
      expect(stageBusy({ ...free, [k]: true })).toBe(true);
    expect(stageBusy({ ...free, worldMs: 100 })).toBe(true);
    expect(stageBusy({ ...free, sinceLinkMs: 200 })).toBe(true);
  });

  it('stands away from the aim and is dropped rather than put over it', () => {
    const v = { left: 0, right: 720 };
    const left = stickerSpot(v, 300, 900, { x: 100, y: 400 }, 150);
    expect(left).not.toBeNull();
    expect(left?.x ?? 0).toBeGreaterThan(360);
    const right = stickerSpot(v, 300, 900, { x: 650, y: 400 }, 150);
    expect(right?.x ?? 999).toBeLessThan(360);
    for (const s of [left, right]) expect(s?.y ?? 999).toBeLessThan(900);
    // An aim right on the spot it would take: none.
    const on = stickerSpot(v, 300, 900, { x: 359, y: 300 + 600 * STICKER.downShare + 75 }, 150);
    expect(on?.x ?? 0).not.toBeCloseTo(359);
    const at = { x: 360 - 720 * STICKER.sideShare, y: 300 + 600 * STICKER.downShare + 75 };
    expect(stickerSpot(v, 300, 900, { x: at.x + 400, y: at.y }, 150)).not.toBeNull();
  });

  it('words have at most five letters, and the picture carries every sticker', () => {
    for (const spec of Object.values(STICKERS)) {
      if (spec.word) expect(wordLetters(spec.word)).toBeLessThanOrEqual(5);
      expect(spec.art).toBeTruthy();
    }
  });
});

describe('the map card at a win', () => {
  it('adds no beat and no cue outside the card beat, and the moment is still 3.2 s', () => {
    expect(cuesInsideBeats(WIN_BEATS, Object.values(CARD_CUES))).toBe(true);
    expect(totalMs(WIN_BEATS)).toBeLessThanOrEqual(WIN_CAP_MS);
    expect(CARD_CUES.star1.at).toBe(520);
    expect(CARD_CUES.star3.at).toBe(760);
  });

  it('puts the latest singers in the bus and the one just freed at the front', () => {
    expect(bandFaces(6, new Set([0, 1, 2, 3, 4, 5, 6]))).toEqual([2, 3, 4, 5, 6]);
    expect(bandFaces(0, new Set([0]))).toEqual([0]);
    expect(bandFaces(3, new Set([1]))).toEqual([1, 3]);
  });

  it('stamps the stars with an overshoot and settles at full size', () => {
    expect(stampScale(0)).toBe(0);
    expect(stampScale(0.6)).toBeGreaterThan(1);
    expect(stampScale(1)).toBe(1);
    expect(starSpot(0, 400).x).toBeLessThan(starSpot(2, 400).x);
    expect(starSpot(1, 400).y).toBeLessThan(0);
  });
});

describe('the progress seam', () => {
  it('tells listeners and survives one that throws', () => {
    const got: string[] = [];
    const offA = onMilestone(() => {
      throw new Error('boom');
    });
    const offB = onMilestone((m) => got.push(m.kind));
    milestone({ kind: 'heart' });
    milestone({ kind: 'chain', n: 4 });
    offA();
    offB();
    expect(got).toEqual(['heart', 'chain']);
    expect(milestoneListeners()).toBe(0);
  });

  it('is on wherever the Carnival is played and can be switched off in a test build', () => {
    expect(resolveProgressArm('?arm=progress:off&verb=carnival', true)).toBe('off');
    expect(resolveProgressArm('?verb=carnival', true)).toBe('on');
  });
});
