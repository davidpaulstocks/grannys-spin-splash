import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import { RAIL } from '../../src/scenes/carnival/progress/progress.data';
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
import {
  beatAt,
  cuesInsideBeats,
  mostAtOnce,
  onScreen,
  partWindows,
  totalMs,
} from '../../src/scenes/carnival/win/beatRules';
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
import {
  CADENCE_AT_MS,
  LAST_BEATS,
  PART_KIND,
  STAMP_AT_MS,
  WELCOME_BEATS,
  WELCOME_CAP_MS,
  WELCOME_CUES,
  WELCOME_SKIP,
  WIN,
  WIN_BEATS,
  WIN_CAP_MS,
  WIN_CUES,
  WIN_FADE_OUT,
  WIN_LOOK,
  WIN_SKIP,
} from '../../src/scenes/carnival/win/win.data';
import {
  CARD_ASPECT,
  CARD_FRAME,
  overlaps,
  welcomeCard,
  winLayout,
  type WinView,
} from '../../src/scenes/carnival/win/winLayout';
import {
  countBefore,
  diveFade,
  diveScale,
  newWelcomeClock,
  newWinClock,
  placeMark,
  popScale,
  skipWelcome,
  skipWin,
  starsFor,
  welcomeFrame,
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
/** Every moment of a list, 10 ms apart. */
const moments = (ms: number): number[] =>
  Array.from({ length: Math.ceil(ms / 10) + 1 }, (_, i) => i * 10);
const progressOn = (on: ReadonlySet<string>): string[] =>
  [...on].filter((p) => PART_KIND[p as keyof typeof PART_KIND] === 'progress');

describe('the end of a place: one idea a beat', () => {
  it('is three beats in order (freed, next, go), 3.2 s at most', () => {
    expect(WIN_BEATS.map((b) => b.id)).toEqual(['freed', 'next', 'go']);
    expect(totalMs(WIN_BEATS)).toBeLessThanOrEqual(WIN_CAP_MS);
    expect(WIN.totalMs).toBe(totalMs(WIN_BEATS));
    expect(totalMs(LAST_BEATS)).toBeLessThanOrEqual(WIN_CAP_MS);
    expect(at(WIN.totalMs - 1).done).toBe(false);
    expect(at(WIN.totalMs).done).toBe(true);
    // Each idea keeps to its own beat.
    expect(
      cuesInsideBeats(
        WIN_BEATS,
        Object.values(WIN_CUES).filter((c) => c.beat !== 'close'),
      ),
    ).toBe(true);
    expect(cuesInsideBeats(LAST_BEATS, [WIN_CUES.close])).toBe(true);
  });

  it('never shows two progress pictures at once, the rail stepping aside and the fades included', () => {
    for (const beats of [WIN_BEATS, LAST_BEATS, WELCOME_BEATS])
      for (const b of beats)
        expect(b.shows.filter((p) => PART_KIND[p] === 'progress').length).toBeLessThanOrEqual(1);
    // The rail is on screen as the moment starts and fades out over its own hide time.
    const rail = [{ from: 0, to: RAIL.hideMs }];
    const windows = partWindows(WIN_BEATS, WIN_FADE_OUT);
    expect(mostAtOnce(windows, PART_KIND, 'progress', rail)).toBe(1);
    expect(mostAtOnce(partWindows(LAST_BEATS, WIN_FADE_OUT), PART_KIND, 'progress', rail)).toBe(1);
    expect(mostAtOnce(partWindows(WELCOME_BEATS), PART_KIND, 'progress')).toBe(1);
    // And frame by frame, from what the views are told is on screen.
    for (const t of moments(WIN.totalMs))
      expect(progressOn(at(t).on).length).toBeLessThanOrEqual(1);
    // The one progress picture is the map card: no road-ahead row, no shelf of singers.
    expect(
      Object.keys(PART_KIND).filter((p) => PART_KIND[p as keyof typeof PART_KIND] === 'progress'),
    ).toEqual(['card']);
  });

  it('frees the singer first, then the map with the pip beside it, then the flight', () => {
    expect(at(0).on.has('singer')).toBe(true);
    expect(at(0).on.has('card')).toBe(false);
    // The rail has gone before the card comes.
    const card = partWindows(WIN_BEATS).find((w) => w.part === 'card');
    expect(RAIL.hideMs).toBeLessThanOrEqual(card?.from ?? 0);
    expect(beatAt(WIN_BEATS, card?.from ?? 0).beat.id).toBe('next');
    // Beats compressed after playtest 25f: freed 800 ms, next 1,100, go 500.
    expect(at(799).on.has('card')).toBe(false);
    expect(at(800).on.has('card')).toBe(true);
    expect(at(800).on.has('singer')).toBe(false);
    expect(at(1000).on.has('pip')).toBe(true);
    expect(at(1980).on.has('pip')).toBe(true);
    expect(at(2100).on.has('pip')).toBe(false);
    expect(at(1980).on.has('world')).toBe(true);
    expect(at(1899).beat).toBe('next');
    expect(at(1900).beat).toBe('go');
  });

  it('plays in order: pop, hop, coin home, into the pip, the pulse, the card, the bus, the dive', () => {
    expect(at(0).pop).toBe(0);
    expect(at(WIN_CUES.pop.ms).pop).toBe(1);
    expect(at(WIN_CUES.hop.at + WIN_CUES.hop.ms / 2).hop).toBeCloseTo(0.5);
    // The coin lands with the climax's closing chord, before the singer drops into the pip.
    expect(at(CADENCE_AT_MS).coin).toBe(1);
    expect(at(CADENCE_AT_MS - 1).coin).toBeLessThan(1);
    expect(CADENCE_AT_MS).toBeLessThan(STAMP_AT_MS);
    expect(at(STAMP_AT_MS - 1).ticked).toBe(false);
    expect(at(STAMP_AT_MS).ticked).toBe(true);
    expect(at(STAMP_AT_MS).pulse).toBe(0);
    expect(at(STAMP_AT_MS + WIN_CUES.pulse.ms).pulse).toBe(1);
    expect(at(STAMP_AT_MS + WIN_CUES.cardIn.ms).cardIn).toBe(1);
    expect(at(800 + WIN_CUES.bus.at + WIN_CUES.bus.ms).bus).toBe(1);
    expect(at(1900).dive).toBe(0);
    expect(at(1900 + WIN_CUES.dive.ms / 2).dive).toBeCloseTo(0.5);
    expect(at(1900 + WIN_CUES.dive.ms).dive).toBe(1);
  });

  it('a press skips to a short flight with everything before it finished, but not in the first moments', () => {
    const early = { ...newWinClock(), t: WIN_SKIP.guardMs - 1 };
    expect(skipWin(early)).toBe(false);
    const c = { ...newWinClock(), t: 600 };
    expect(skipWin(c)).toBe(true);
    expect(skipWin(c)).toBe(false);
    const f = winFrame(c);
    expect([f.ticked, f.toPip, f.coin, f.bloom, f.bus, f.cardIn]).toEqual([true, 1, 1, 1, 1, 1]);
    expect(f.beat).toBe('go');
    expect(f.done).toBe(false);
    expect(progressOn(f.on)).toEqual(['card']);
    c.t += WIN_SKIP.goMs;
    expect(winFrame(c).done).toBe(true);
    const late = { ...newWinClock(), t: 2600 };
    expect(skipWin(late)).toBe(false);
  });

  it("at the journey's end there is no card: the singer is freed and it all closes", () => {
    const last = (t: number) => winFrame({ ...newWinClock(true), t });
    expect(last(1500).on.has('card')).toBe(false);
    expect(last(1500).on.has('pip')).toBe(true);
    expect(last(totalMs(LAST_BEATS)).done).toBe(true);
    expect(last(1000 + WIN_CUES.close.at + WIN_CUES.close.ms).close).toBe(1);
  });

  it('pops past full size and settles, and dives ever faster into the card', () => {
    expect(popScale(0.62)).toBeGreaterThan(1);
    expect(popScale(1)).toBe(1);
    expect(diveScale(0, WIN_LOOK.diveZoom)).toBe(1);
    expect(diveScale(1, WIN_LOOK.diveZoom)).toBe(WIN_LOOK.diveZoom);
    expect(diveScale(0.5, WIN_LOOK.diveZoom)).toBeLessThan((1 + WIN_LOOK.diveZoom) / 2);
    expect(diveFade(0.3)).toBe(0);
    expect(diveFade(1)).toBe(1);
  });

  it('gives three stars, less one for each round the villain won, never under one', () => {
    expect([0, 1, 2, 5].map(starsFor)).toEqual([3, 2, 1, 1]);
  });
});

describe('the welcome back: the card alone', () => {
  it('lasts 1.2 s at most, shows one picture, and a press skips to a short flight', () => {
    expect(totalMs(WELCOME_BEATS)).toBeLessThanOrEqual(WELCOME_CAP_MS);
    for (const t of moments(totalMs(WELCOME_BEATS)))
      expect(progressOn(onScreen(partWindows(WELCOME_BEATS), t)).length).toBeLessThanOrEqual(1);
    const c = newWelcomeClock();
    c.t = WELCOME_SKIP.guardMs - 1;
    expect(skipWelcome(c)).toBe(false);
    c.t = 400;
    expect(skipWelcome(c)).toBe(true);
    expect(skipWelcome(c)).toBe(false);
    expect(welcomeFrame(c).bus).toBe(1);
    c.t = 400 + WELCOME_SKIP.goMs;
    expect(welcomeFrame(c).done).toBe(true);
    const fresh = newWelcomeClock();
    fresh.t = totalMs(WELCOME_BEATS);
    expect(welcomeFrame(fresh).done).toBe(true);
    fresh.t = WELCOME_CUES.cardIn.ms;
    expect(welcomeFrame(fresh).cardIn).toBe(1);
    expect(welcomeFrame(fresh).dim).toBe(1);
  });
});

describe('the band pip and the marks', () => {
  it('counts up by one for a new singer and stays for one freed before', () => {
    expect(countBefore(3, false)).toBe(2);
    expect(countBefore(3, true)).toBe(3);
    expect(countBefore(0, false)).toBe(0);
  });

  it('marks only a place that completes a band of five (a gold record), and the last with the crown', () => {
    expect(placeMark(0)).toBeNull();
    expect(placeMark(3)).toBeNull();
    expect(placeMark(4)).toBe('record');
    expect(placeMark(9)).toBe('record');
    expect(placeMark(MAP_PLACES.length - 1)).toBe('crown');
  });
});

describe('where the moment stands on every screen', () => {
  for (const v of VIEWS) {
    it(`${v.width}x${v.height}: the card, the singer and the pip stay clear of the HUD, the launcher and each other`, () => {
      const rigTop = v.portrait ? v.top + v.height - 448 : v.top + v.height - 170;
      const l = winLayout(v, rigTop);
      const right = v.left + v.width;
      const frame = { ...l.card, w: l.card.w + CARD_FRAME * 2, h: l.card.h + CARD_FRAME * 2 };
      expect(l.card.w / l.card.h).toBeCloseTo(CARD_ASPECT);
      expect(frame.x - frame.w / 2).toBeGreaterThanOrEqual(v.left);
      expect(frame.x + frame.w / 2).toBeLessThanOrEqual(right);
      expect(frame.y - frame.h / 2).toBeGreaterThanOrEqual(v.top + 80);
      // One picture at a time, so the card is big.
      expect(l.card.w).toBeGreaterThanOrEqual(480);
      // The pip sits beside the card (under it upright), clear of it and over the launcher.
      expect(overlaps(l.pip, frame)).toBe(false);
      expect(l.pip.y).toBeGreaterThan(l.card.y);
      expect(l.pip.y + l.pip.h / 2).toBeLessThanOrEqual(rigTop);
      expect(l.pip.x - l.pip.w / 2).toBeGreaterThanOrEqual(v.left);
      expect(l.pip.x + l.pip.w / 2).toBeLessThanOrEqual(right);
      // The singer stands in the middle of the stage, its head clear of the HUD, its feet over the launcher.
      expect(l.hero.y - l.hero.h).toBeGreaterThan(v.top + 80);
      expect(l.hero.y).toBeLessThanOrEqual(rigTop);
      expect(l.hero.x).toBeCloseTo(v.left + v.width / 2);
      if (v.portrait) expect(l.hero.y).toBeLessThan(l.pip.y - l.pip.h / 2);
      else expect(l.card.w).toBeGreaterThanOrEqual(560);
      const w = welcomeCard(v, rigTop);
      expect(w.w / w.h).toBeCloseTo(CARD_ASPECT);
      expect(w.y - w.h / 2 - CARD_FRAME).toBeGreaterThanOrEqual(v.top + 80);
      expect(w.y + w.h / 2 + CARD_FRAME).toBeLessThanOrEqual(rigTop);
      expect(w.x + w.w / 2 + CARD_FRAME).toBeLessThanOrEqual(right);
    });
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
