import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import {
  type AlbumSave,
  clearLosses,
  freedCount,
  freedIndices,
  lossesIn,
  noteLoss,
  starsOf,
  withFreed,
} from '../../src/scenes/carnival/win/album';
import { JOURNEY_CROP, JOURNEY_WINDOWS } from '../../src/scenes/carnival/win/journeyCrops.data';
import {
  HOPS,
  cardColour,
  cardPoint,
  hopWindow,
  journeyIndex,
  journeyPicture,
  pencilPicture,
  roadAt,
  villainSpot,
} from '../../src/scenes/carnival/win/journeyRules';
import {
  GLOAT,
  NYAH_STARTS,
  autoRetry,
  canRetry,
  gloatPose,
  headStartHp,
  nyahAt,
} from '../../src/scenes/carnival/win/loss/gloatRules';
import { BAND, STAMP_AT_MS, WIN, WIN_LOOK } from '../../src/scenes/carnival/win/win.data';
import {
  CARD_ASPECT,
  PRIZE_SPOT,
  overlaps,
  rowFrame,
  rowXs,
  standing,
  winLayout,
  type WinView,
} from '../../src/scenes/carnival/win/winLayout';
import {
  countBefore,
  diveFade,
  diveScale,
  newWinClock,
  popScale,
  rowPlan,
  skipWin,
  slotLook,
  starsFor,
  winFrame,
} from '../../src/scenes/carnival/win/winRules';
import { NYAH_MS } from '../../src/scenes/carnival/win/winSynth';
import { resolveWinArm } from '../../src/systems/btFactors';

const at = (t: number) => winFrame({ ...newWinClock(), t });
const view = (width: number, height: number): WinView => ({
  left: (1280 - width) / 2,
  top: (720 - height) / 2,
  width,
  height,
  portrait: height > width,
});
const VIEWS = [
  view(720, 1558),
  view(720, 1280),
  view(1040, 1280),
  view(1280, 720),
  view(1560, 720),
];

describe('the end-of-place moment: its beats', () => {
  it('is over inside three and a half seconds, with the next world already showing', () => {
    expect(WIN.totalMs).toBeLessThanOrEqual(3500);
    expect(WIN.diveAtMs + WIN.diveMs).toBe(WIN.totalMs);
    expect(at(WIN.totalMs - 1).done).toBe(false);
    expect(at(WIN.totalMs).done).toBe(true);
    // The next villain is on the card well before the flight: the open question is up within a second.
    expect(WIN.villainAtMs).toBeLessThan(1000);
    expect(diveFade(1)).toBe(1);
  });

  it('plays in order: pop, stars, flash, flight, stamp, colour, bus, dive', () => {
    expect(at(0).pop).toBe(0);
    expect(at(WIN.popMs).pop).toBe(1);
    expect(at(WIN.starAtMs[2] ?? 0).stars).toBe(3);
    expect(at(WIN.snapAtMs - 1).sticker).toBe(false);
    expect(at(WIN.snapAtMs).flash).toBe(1);
    expect(at(STAMP_AT_MS - 1).stamped).toBe(false);
    expect(at(STAMP_AT_MS).stamped).toBe(true);
    expect(at(STAMP_AT_MS).bloom).toBe(0);
    expect(at(STAMP_AT_MS + WIN.bloomMs).bloom).toBe(1);
    expect(WIN.busAtMs).toBeGreaterThanOrEqual(STAMP_AT_MS);
    expect(at(WIN.busAtMs + WIN.busMs).bus).toBe(1);
    expect(WIN.busAtMs + WIN.busMs).toBeLessThanOrEqual(WIN.diveAtMs);
    expect(at(WIN.diveAtMs).dive).toBe(0);
    expect(at(WIN.diveAtMs + WIN.diveMs / 2).dive).toBeCloseTo(0.5);
  });

  it('a press skips to a short dive with everything before it finished, but not in the first moments', () => {
    const early = { ...newWinClock(), t: WIN.skipGuardMs - 1 };
    expect(skipWin(early)).toBe(false);
    const c = { ...newWinClock(), t: 600 };
    expect(skipWin(c)).toBe(true);
    expect(skipWin(c)).toBe(false);
    const f = winFrame(c);
    expect([f.stamped, f.fly, f.bloom, f.bus, f.stars]).toEqual([true, 1, 1, 1, 3]);
    expect(f.done).toBe(false);
    c.t += WIN.skipDiveMs;
    expect(winFrame(c).done).toBe(true);
    const late = { ...newWinClock(), t: WIN.diveAtMs + 10 };
    expect(skipWin(late)).toBe(false);
  });

  it('pops past full size and settles, and dives ever faster into the card', () => {
    expect(popScale(0.62)).toBeGreaterThan(1);
    expect(popScale(1)).toBe(1);
    expect(diveScale(0, WIN_LOOK.diveZoom)).toBe(1);
    expect(diveScale(1, WIN_LOOK.diveZoom)).toBe(WIN_LOOK.diveZoom);
    expect(diveScale(0.5, WIN_LOOK.diveZoom)).toBeLessThan((1 + WIN_LOOK.diveZoom) / 2);
    expect(diveFade(0.3)).toBe(0);
  });

  it('gives three stars, less one for each round the villain won, never under one', () => {
    expect([0, 1, 2, 5].map(starsFor)).toEqual([3, 2, 1, 1]);
  });
});

describe('the band row', () => {
  it('opens on the first singer with the next one caged and the rest in shadow', () => {
    const plan = rowPlan(0, new Set(), BAND.portraitSlots);
    expect(plan.map((s) => s.role)).toEqual(['new', 'next', 'later', 'later', 'later', 'later']);
    expect(plan.map((s) => s.index)).toEqual([0, 1, 2, 3, 4, 5]);
  });

  it('keeps the last three freed before the new one, and shows a gap for one never freed', () => {
    const plan = rowPlan(5, new Set([2, 4]), BAND.portraitSlots);
    expect(plan.map((s) => [s.index, s.role])).toEqual([
      [2, 'freed'],
      [3, 'missed'],
      [4, 'freed'],
      [5, 'new'],
      [6, 'next'],
      [7, 'later'],
    ]);
  });

  it('ends on the last singer with nobody after, and caps the far side sideways', () => {
    expect(rowPlan(24, new Set([21, 22, 23]), BAND.portraitSlots).at(-1)).toEqual({
      index: 24,
      role: 'new',
    });
    const side = rowPlan(10, new Set([7, 8, 9]), BAND.lead + 1 + BAND.sideSlots, BAND.sideSlots);
    expect(side.filter((s) => s.index > 10)).toHaveLength(BAND.sideSlots);
  });

  it('never leaves a shelf empty: the singer just won waits as its own faint shadow until it lands', () => {
    expect(slotLook('new', false)).toEqual({ shadow: true, alpha: WIN_LOOK.waitAlpha });
    expect(slotLook('new', true)).toEqual({ shadow: false, alpha: 1 });
    expect(slotLook('freed', false)).toEqual({ shadow: false, alpha: 1 });
    expect(slotLook('next', false).alpha).toBe(WIN_LOOK.nextAlpha);
    expect(slotLook('missed', true).alpha).toBe(WIN_LOOK.shadeAlpha);
    // The waiting shadow is fainter than a singer still to free, so the two never read alike.
    expect(WIN_LOOK.waitAlpha).toBeLessThan(WIN_LOOK.shadeAlpha);
    // Sideways on the first world the left shelf holds only the new singer: before the stamp it still shows something.
    const side = rowPlan(0, new Set(), BAND.lead + 1 + BAND.sideSlots, BAND.sideSlots);
    const before = side.slice(0, side.findIndex((s) => s.role === 'new') + 1);
    expect(before.map((s) => s.role)).toEqual(['new']);
    for (const s of before) expect(slotLook(s.role, false).alpha).toBeGreaterThan(0);
  });

  it('counts up by one for a new singer and stays for one freed before', () => {
    expect(countBefore(3, false)).toBe(2);
    expect(countBefore(3, true)).toBe(3);
  });
});

describe('where the moment stands on every screen', () => {
  for (const v of VIEWS) {
    for (const prize of [true, false]) {
      it(`${v.width}x${v.height}${prize ? ' with a launcher held up' : ''}: nothing collides or leaves the screen`, () => {
        const rigTop = v.portrait ? v.top + v.height - 448 : v.top + v.height - 206;
        const l = winLayout(v, rigTop, prize);
        const right = v.left + v.width;
        const bottom = v.top + v.height;
        expect(l.card.w / l.card.h).toBeCloseTo(CARD_ASPECT);
        expect(l.card.x - l.card.w / 2).toBeGreaterThanOrEqual(v.left);
        expect(l.card.x + l.card.w / 2).toBeLessThanOrEqual(right);
        expect(l.card.y - l.card.h / 2).toBeGreaterThanOrEqual(v.top + 90);
        const plan = rowPlan(
          6,
          new Set([3, 4, 5]),
          v.portrait ? BAND.portraitSlots : 7,
          v.portrait ? 6 : BAND.sideSlots,
        );
        const xs = rowXs(l, plan);
        for (let i = 1; i < xs.length; i++) expect(xs[i]).toBeGreaterThan(xs[i - 1] ?? 0);
        const frame = rowFrame(l, plan);
        for (const shelf of frame.shelves) {
          expect(shelf.x - shelf.w / 2).toBeGreaterThanOrEqual(v.left);
          expect(shelf.x + shelf.w / 2).toBeLessThanOrEqual(right);
          expect(shelf.y + shelf.h / 2).toBeLessThanOrEqual(bottom);
          // The singer just won, its stars and its tally stand clear of the band.
          expect(
            overlaps(
              standing(l.hero.x, l.tallyY + 20, l.hero.h + 40 + (l.tallyY - l.hero.y)),
              shelf,
            ),
          ).toBe(false);
        }
        expect(l.starsY - 30).toBeGreaterThan(v.top + 40);
        if (v.portrait) {
          // The band stands above the launcher; the stars are clear of the card.
          expect(l.row.feetY).toBeLessThan(rigTop);
          expect(l.starsY - 30).toBeGreaterThanOrEqual(l.card.y + l.card.h / 2);
          expect(l.cardRestY).toBeGreaterThanOrEqual(l.card.y);
          if (prize)
            expect(l.hero.x + l.hero.h * 0.45).toBeLessThanOrEqual(
              l.centreX + PRIZE_SPOT.portraitX - PRIZE_SPOT.halfW + 30,
            );
        } else {
          // Sideways the two shelves leave the launcher its lane.
          const [a, b] = frame.shelves;
          expect((a?.x ?? 0) + (a?.w ?? 0) / 2).toBeLessThan(l.centreX - 120);
          expect((b?.x ?? 0) - (b?.w ?? 0) / 2).toBeGreaterThan(l.centreX + 120);
        }
      });
    }
  }
});

describe('the tour card', () => {
  it('has a picture and a pencil drawing for every hop of the journey', () => {
    expect(HOPS).toBe(MAP_PLACES.length - 1);
    expect(JOURNEY_CROP.width / JOURNEY_CROP.height).toBeCloseTo(CARD_ASPECT);
    for (let i = 0; i < HOPS; i++) {
      expect(existsSync(`public/${journeyPicture(i).path}`), `hop ${i}`).toBe(true);
      expect(existsSync(`public/${pencilPicture(i).path}`), `hop ${i} pencil`).toBe(true);
    }
    expect(hopWindow(HOPS)).toBeNull();
  });

  it('shows both places of every hop well inside the picture, with room over the next for its villain', () => {
    JOURNEY_WINDOWS.forEach((w, i) => {
      expect(w.w / w.h).toBeCloseTo(CARD_ASPECT, 1);
      for (const p of [cardPoint(i, w), cardPoint(i + 1, w)]) {
        expect(p, `hop ${i}`).not.toBeNull();
        expect(p?.x ?? -1, `hop ${i} x`).toBeGreaterThan(0.1);
        expect(p?.x ?? 2, `hop ${i} x`).toBeLessThan(0.9);
        expect(p?.y ?? -1, `hop ${i} y`).toBeGreaterThan(0.2);
        expect(p?.y ?? 2, `hop ${i} y`).toBeLessThan(0.9);
      }
      const to = cardPoint(i + 1, w);
      if (to) expect(villainSpot(to).y).toBeGreaterThanOrEqual(0.2);
    });
  });

  it('drives a road that starts and ends on the two places and never leaves the card', () => {
    for (let i = 0; i < HOPS; i++) {
      const c = cardColour(i, new Set());
      if (!c.from || !c.to) throw new Error(`hop ${i} has no places`);
      const a = roadAt(c.from, c.to, 0, CARD_ASPECT);
      const b = roadAt(c.from, c.to, 1, CARD_ASPECT);
      expect([a.x, a.y]).toEqual([c.from.x, c.from.y]);
      expect(b.x).toBeCloseTo(c.to.x);
      expect(b.y).toBeCloseTo(c.to.y);
      for (let k = 0; k <= 1; k += 0.1) {
        const p = roadAt(c.from, c.to, k, CARD_ASPECT);
        expect(p.x, `hop ${i}`).toBeGreaterThan(0.02);
        expect(p.x, `hop ${i}`).toBeLessThan(0.98);
        expect(p.y, `hop ${i}`).toBeGreaterThan(0.02);
        expect(p.y, `hop ${i}`).toBeLessThan(0.98);
      }
    }
  });

  it('colours what is free: earlier places in the album and the roads between them, never the next place', () => {
    const c = cardColour(1, new Set([0]));
    expect(c.from?.index).toBe(1);
    expect(c.to?.index).toBe(2);
    expect(c.lit.map((p) => p.index)).toEqual([0]);
    expect(c.roads.map((r) => [r.a.index, r.b.index])).toEqual([[0, 1]]);
    const fresh = cardColour(0, new Set());
    expect(fresh.lit).toEqual([]);
    expect(fresh.roads).toEqual([]);
    // A place skipped by a tester stays pencil, and no road is coloured to it.
    expect(cardColour(2, new Set([0])).roads.some((r) => r.a.index === 1 || r.b.index === 1)).toBe(
      false,
    );
    expect(journeyIndex('garden')).toBe(0);
    expect(journeyIndex('nowhere')).toBe(-1);
  });
});

describe('the album', () => {
  it('keeps a singer for good with its best stars, and counts them', () => {
    const a = withFreed<AlbumSave>({}, 'garden', 2);
    expect(starsOf(a, 'garden')).toBe(2);
    expect(withFreed(a, 'garden', 1)).toBe(a);
    const b = withFreed(withFreed(a, 'garden', 3), 'kitchen', 1);
    expect(b.carnivalFreed).toEqual({ garden: 3, kitchen: 1 });
    expect(freedCount(b)).toBe(2);
    expect([...freedIndices(b)]).toEqual([0, 1]);
    expect(freedCount({})).toBe(0);
  });

  it("counts a place's lost rounds until it is won", () => {
    clearLosses('garden');
    noteLoss('garden');
    noteLoss('garden');
    expect(lossesIn('garden')).toBe(2);
    expect(lossesIn('kitchen')).toBe(0);
    clearLosses('garden');
    expect(lossesIn('garden')).toBe(0);
  });
});

describe('the `win` factor', () => {
  it('is on wherever the Carnival is played, off elsewhere, and a link can force it', () => {
    expect(resolveWinArm('?verb=carnival', true)).toBe('on');
    expect(resolveWinArm('?verb=carnival&arm=win:off', true)).toBe('off');
    expect(resolveWinArm('', true)).toBe('on');
    expect(resolveWinArm('?verb=concert', true)).toBe('off');
    expect(resolveWinArm('?arm=win:off', false)).toBe('on');
    expect(resolveWinArm('?arm=win:on', true)).toBe('on');
  });
});

describe("the villain's gloat", () => {
  it('lasts two and a half seconds at most, and the rematch starts by itself half a second later', () => {
    expect(GLOAT.tauntMs).toBeLessThanOrEqual(2500);
    expect(GLOAT.autoMs).toBeLessThanOrEqual(3000);
    expect(GLOAT.swoopMs + NYAH_MS).toBeLessThanOrEqual(GLOAT.tauntMs);
    expect(canRetry(GLOAT.guardMs - 1)).toBe(false);
    expect(canRetry(GLOAT.guardMs)).toBe(true);
    expect(autoRetry(GLOAT.autoMs - 1)).toBe(false);
    expect(autoRetry(GLOAT.autoMs)).toBe(true);
  });

  it('never gives him health back, always takes a hit off, and leaves him one', () => {
    expect(headStartHp(8, 14)).toBe(6);
    expect(headStartHp(14, 14)).toBe(12);
    expect(headStartHp(2, 14)).toBe(1);
    expect(headStartHp(1, 14)).toBe(1);
    expect(headStartHp(3, 4)).toBe(2);
    for (let hp = 1; hp <= 40; hp++) {
      const next = headStartHp(hp, 40);
      expect(next).toBeLessThanOrEqual(hp);
      expect(next).toBeGreaterThanOrEqual(1);
    }
  });

  it('bounces him once for each "nyah", bigger when he has outlasted her than behind a knock-out card', () => {
    expect(NYAH_STARTS[0]).toBe(GLOAT.swoopMs);
    expect(nyahAt(0)).toBe(-1);
    expect(nyahAt((NYAH_STARTS[2] ?? 0) + 10)).toBe(2);
    expect(nyahAt(GLOAT.swoopMs + NYAH_MS + 1)).toBe(-1);
    const mid = (NYAH_STARTS[0] ?? 0) + 145;
    const out = gloatPose(mid, 'outlasted');
    const ko = gloatPose(mid, 'ko');
    expect(out.k).toBe(1);
    expect(out.scale).toBeCloseTo(GLOAT.grow);
    expect(out.hop).toBeGreaterThan(GLOAT.hopPx * 0.9);
    expect(ko.k).toBe(0);
    expect(ko.scale).toBeLessThan(out.scale);
    expect(gloatPose(0, 'outlasted').scale).toBe(1);
  });
});
