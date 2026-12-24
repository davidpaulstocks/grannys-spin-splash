import { describe, expect, it } from 'vitest';

import {
  FLOURISH,
  NAME,
  NAME_COMMON,
  NAME_TIME,
} from '../../src/scenes/carnival/unlock/name/name.data';
import {
  dockAlpha,
  fitName,
  flourishOf,
  lineWidth,
  nameColour,
  nameDensity,
  nameLines,
  namePlace,
  placeLetters,
  slamAt,
  wordBox,
  type Measure,
} from '../../src/scenes/carnival/unlock/name/nameRules';
import { CARNIVAL_LADDER } from '../../src/scenes/carnival/launchers/catalogRules';
import { launcherDef } from '../../src/scenes/carnival/launchers/launcherDefs';
import { viewSizeFor } from '../../src/utils/view';

/** A stand-in for Fredoka 700 upper case: 0.68 of the font size a letter, a space 0.3. */
const measure: Measure = (t, px) => [...t].reduce((n, ch) => n + (ch === ' ' ? 0.3 : 0.68) * px, 0);
const SCREENS: readonly (readonly [number, number])[] = [
  [414, 896],
  [390, 844],
  [360, 640],
  [1280, 720],
  [820, 1180],
];

describe('the name: its lines', () => {
  it('keeps a name of up to 12 characters on one line, upper case', () => {
    expect(nameLines('Shark Soaker')).toEqual(['SHARK SOAKER']);
  });
  it('splits a longer name at the space nearest its middle', () => {
    expect(nameLines('Rocking Chair Flinger')).toEqual(['ROCKING CHAIR', 'FLINGER']);
    expect(nameLines('Traffic Light Blaster')).toEqual(['TRAFFIC LIGHT', 'BLASTER']);
    expect(nameLines('Bowling Ball Blaster')).toEqual(['BOWLING BALL', 'BLASTER']);
  });
  it('never splits a single long word', () => {
    expect(nameLines('Supercalifragilistic')).toEqual(['SUPERCALIFRAGILISTIC']);
  });
});

describe('the name: it always fits the view', () => {
  for (const [w, h] of SCREENS) {
    const s = viewSizeFor(w, h, true);
    for (const id of CARNIVAL_LADDER) {
      const name = launcherDef(id)?.name ?? id;
      it(`${w}x${h}: ${name}`, () => {
        const fit = fitName(name, measure, s.width, s.portrait);
        const share = s.portrait ? NAME.widthShare.portrait : NAME.widthShare.landscape;
        const widest = Math.max(...fit.lines.map((l) => lineWidth(l, fit.px, measure)));
        expect(widest).toBeLessThanOrEqual(s.width * share + 0.01);
        expect(fit.cap).toBeLessThanOrEqual(NAME.capMaxPx + 0.01);
        const box = wordBox(fit, placeLetters(fit, measure), measure);
        // With its tilt and bounce it stays well inside the view's width.
        expect(box.right - box.left).toBeLessThan(s.width - 16);
      });
    }
  }
  it('gives a short name a cap height of 56 px or more upright', () => {
    const fit = fitName('Splash Jr', measure, 720, true);
    expect(fit.cap).toBeGreaterThanOrEqual(NAME.capMinPx);
  });
});

describe('the letters', () => {
  it('tilt left and right in turn and bounce up and down', () => {
    const fit = fitName('Hydro', measure, 720, true);
    const s = placeLetters(fit, measure);
    expect(s.map((l) => l.ch).join('')).toBe('HYDRO');
    expect(s[0]?.rot).toBeLessThan(0);
    expect(s[1]?.rot).toBeGreaterThan(0);
    expect((s[1]?.y ?? 0) - (s[0]?.y ?? 0)).toBeCloseTo(2 * NAME.bounceCap * fit.cap);
    expect(s[0]?.x).toBeLessThan(s[4]?.x ?? 0);
  });
  it('skip spaces and put a second line below the first', () => {
    const fit = fitName('Rocking Chair Flinger', measure, 720, true);
    const s = placeLetters(fit, measure);
    expect(s.length).toBe(19);
    expect(s[18]?.y).toBeGreaterThan(s[0]?.y ?? 0);
  });
});

describe('the slam, the dock and the tiers', () => {
  it('slams from 2.4 times its size, past 1, and settles at exactly 1', () => {
    expect(slamAt(0).scale).toBeCloseTo(NAME_TIME.slamFrom);
    const mid = [20, 60, 100, 140].map((t) => slamAt(t).scale);
    expect(Math.min(...mid)).toBeLessThan(1);
    expect(slamAt(NAME_TIME.slamMs).scale).toBe(1);
    expect(slamAt(NAME_TIME.wobbleMs).rot).toBeCloseTo(0);
  });
  it('stays two seconds docked, then fades in 300 ms', () => {
    expect(dockAlpha(1999)).toBe(1);
    expect(dockAlpha(2150)).toBeCloseTo(0.5);
    expect(dockAlpha(2300)).toBe(0);
  });
  it('has a flourish by tier: plain, glints, a swoosh, a starburst, a crown', () => {
    expect(flourishOf(0).glints).toBe(0);
    expect(flourishOf(2).glints).toBe(4);
    expect(flourishOf(4).swoosh).toBe(true);
    expect(flourishOf(6).burst).toBe(true);
    expect(flourishOf(8).crown).toBe(true);
    expect(flourishOf(99)).toBe(FLOURISH[8]);
  });
  it('bakes between 1.5 and 2.5 texture pixels a logical px', () => {
    expect(nameDensity(1)).toBe(1.5);
    expect(nameDensity(1.25)).toBeCloseTo(1.5625);
    expect(nameDensity(2)).toBe(2.5);
  });
});

describe('where the name stands while the launcher is held up', () => {
  const pic = { x: 360, y: 700, h: 200 };
  it('goes under the picture when that keeps it off the launcher in her hands', () => {
    const p = namePlace(pic, 120, { rigTop: 1100, hudBottom: 300 });
    expect(p.y).toBeCloseTo(700 + 100 + NAME.belowPicturePx + 60);
    expect(p.scale).toBe(1);
  });
  it('goes above the picture when under would cover the launcher in her hands', () => {
    const p = namePlace(pic, 120, { rigTop: 900, hudBottom: 300 });
    expect(p.y + 60).toBeLessThanOrEqual(pic.y - pic.h / 2);
  });
  it('when neither side has room, shrinks on the roomier side and never covers the picture held up', () => {
    const fits = namePlace(pic, 120, { rigTop: 900, hudBottom: 560 });
    expect(fits.scale).toBeLessThan(1);
    expect(fits.y - 60 * fits.scale).toBeGreaterThanOrEqual(pic.y + pic.h / 2);
    expect(fits.y + 60 * fits.scale).toBeLessThanOrEqual(900 + 0.01);
    const tight = namePlace(pic, 120, { rigTop: 780, hudBottom: 580 });
    expect(tight.scale).toBe(NAME.fitMin);
    // Squeezed both ways it may touch the launcher in hand or the HUD, never the prize.
    const half = 60 * tight.scale;
    const clear = tight.y - half >= pic.y + pic.h / 2 || tight.y + half <= pic.y - pic.h / 2;
    expect(clear).toBe(true);
  });
  it('letters the commonest tier in warm orange, the others in their rarity colour', () => {
    expect(nameColour('common', '#6B6F8C')).toBe(NAME_COMMON);
    expect(nameColour('rare', '#4DB3E5')).toBe('#4DB3E5');
  });
});

describe('the side the name takes is kept while the picture bobs', () => {
  it('stays above once chosen, even when a bob would just make room under', () => {
    const room = { rigTop: 930, hudBottom: 300 };
    const first = namePlace({ x: 360, y: 700, h: 200 }, 120, room);
    expect(first.side).toBe('above');
    const bobbed = namePlace({ x: 360, y: 692, h: 200 }, 120, room, first.side);
    expect(bobbed.side).toBe('above');
    expect(namePlace({ x: 360, y: 692, h: 200 }, 120, room).side).toBe('under');
  });
});
