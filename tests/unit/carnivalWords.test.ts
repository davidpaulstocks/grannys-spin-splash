import { describe, expect, it } from 'vitest';

import { BANNER, BannerQueue, bannerRank } from '../../src/scenes/carnival/words/bannerRules';
import {
  WORDS,
  classify,
  overlaps,
  planWord,
  settle,
  type LiveWord,
  type WordArea,
} from '../../src/scenes/carnival/words/wordRules';

const area: WordArea = { left: 0, right: 720, top: 120, bottom: 1500, avoid: [] };
const live = (o: Partial<LiveWord> & { id: number }): LiveWord => ({
  cls: 'word',
  text: 'Splosh!',
  x: 360,
  y: 600,
  w: 120,
  h: 40,
  age: 0.1,
  ...o,
});
const ask = (text: string, big = false, x = 360, y = 600) => ({
  cls: classify(text, big),
  text,
  x,
  y,
  w: 100,
  h: 40,
});

describe('classifying words', () => {
  it('knows coin pops, chain numbers, words and big words', () => {
    expect(classify('+12', false)).toBe('pop');
    expect(classify('-30', false)).toBe('pop');
    expect(classify('x7', false)).toBe('chain');
    expect(classify('Boing!', false)).toBe('word');
    expect(classify('SOLO! +40', true)).toBe('big');
  });
});

describe('coin pops are summed, chain numbers updated in place', () => {
  it('a +N landing within 250 ms and nearby is added to the one there', () => {
    const plan = planWord(
      ask('+5', false, 380, 610),
      [live({ id: 1, cls: 'pop', text: '+12', age: 0.1 })],
      area,
    );
    expect(plan).toEqual({ act: 'merge', id: 1, text: '+17' });
  });

  it('an older or far-off pop is not merged', () => {
    const old = planWord(ask('+5'), [live({ id: 1, cls: 'pop', text: '+12', age: 0.4 })], area);
    expect(old.act).toBe('place');
    const far = planWord(
      ask('+5', false, 360, 1000),
      [live({ id: 1, cls: 'pop', text: '+12' })],
      area,
    );
    expect(far.act).toBe('place');
  });

  it('a chain number nearby is replaced by the new one', () => {
    const plan = planWord(ask('x9'), [live({ id: 3, cls: 'chain', text: 'x8', age: 0.5 })], area);
    expect(plan).toEqual({ act: 'merge', id: 3, text: 'x9' });
  });
});

describe('no pile-ups', () => {
  it('the same word again soon and nearby is not shown twice', () => {
    expect(planWord(ask('Splosh!'), [live({ id: 1 })], area).act).toBe('skip');
  });

  it('a new word is lifted clear of the one under it', () => {
    const plan = planWord(ask('Boing!'), [live({ id: 1 })], area);
    expect(plan.act).toBe('place');
    if (plan.act !== 'place') return;
    expect(overlaps({ x: plan.x, y: plan.y, w: 100, h: 40 }, live({ id: 1 }), WORDS.gapPx)).toBe(
      false,
    );
  });

  it('never more than the cap: a pop gives way, a word pushes off a chain number', () => {
    const full = Array.from({ length: WORDS.cap }, (_, i) =>
      live({ id: i + 1, cls: i === 0 ? 'chain' : 'word', text: `w${i}`, y: 200 + i * 200 }),
    );
    expect(planWord(ask('+3', false, 360, 1300), full, area).act).toBe('place');
    const allWords = full.map((w) => ({ ...w, cls: 'word' as const }));
    expect(planWord(ask('+3', false, 360, 1300), allWords, area).act).toBe('skip');
    const big = planWord(ask('SOLO!', true, 360, 1300), allWords, area);
    expect(big.act === 'place' && big.evict.length).toBe(1);
  });

  it('a crowd it cannot climb out of: a small word is dropped, not drawn over the others', () => {
    const tower = Array.from({ length: 4 }, (_, i) =>
      live({ id: i + 1, cls: 'big', text: `b${i}`, y: 600 - i * 46 }),
    );
    expect(planWord(ask('Boing!'), tower, area).act).toBe('skip');
  });
});

describe('the safe area', () => {
  it('keeps words under the HUD and inside the view', () => {
    expect(settle(5, 10, 100, 40, area)).toEqual({ x: 50, y: 140 });
  });

  it('lifts a word off the blaster and out of the cage corner', () => {
    const blaster = { x: 360, y: 1350, w: 340, h: 300 };
    const at = settle(360, 1400, 100, 40, { ...area, avoid: [blaster] });
    expect(overlaps({ ...at, w: 100, h: 40 }, blaster)).toBe(false);
    const cage = { x: 100, y: 220, w: 180, h: 230 };
    const near = settle(120, 240, 100, 40, { ...area, avoid: [cage] });
    expect(overlaps({ ...near, w: 100, h: 40 }, cage)).toBe(false);
  });
});

describe('one banner at a time', () => {
  it('ranks the boss above a lucky shot above a chain word', () => {
    expect(bannerRank('BOSS DOWN!')).toBeGreaterThan(bannerRank('PERFECT!'));
    expect(bannerRank('PERFECT!')).toBeGreaterThan(bannerRank('WOW!'));
    // The Great Gong's own word takes the banner from the chain's (they used to land in the same frame).
    expect(bannerRank('GONG!')).toBeGreaterThan(bannerRank('BIGGER SPLASH!'));
  });

  it('a more important banner takes the stage at once; a lesser one waits, a chain word is dropped', () => {
    const q = new BannerQueue();
    expect(q.offer({ text: 'PERFECT!', colour: '', ms: 520, rank: 2 })).toBe(true);
    expect(q.offer({ text: 'WOW!', colour: '', ms: 700, rank: 1 })).toBe(false);
    expect(q.waiting).toBe(0);
    expect(q.offer({ text: 'BOSS DOWN!', colour: '', ms: 1200, rank: 3 })).toBe(true);
    expect(q.offer({ text: 'BIGGER SPLASH!', colour: '', ms: 800, rank: 2 })).toBe(false);
    expect(q.waiting).toBe(1);
    q.tick(1200);
    expect(q.current?.text).toBe('BIGGER SPLASH!');
  });

  it('an equal banner waits until the current has been read', () => {
    const q = new BannerQueue();
    q.offer({ text: 'NICE!', colour: '', ms: 700, rank: 1 });
    expect(q.offer({ text: 'WOW!', colour: '', ms: 700, rank: 1 })).toBe(false);
    q.tick(BANNER.minShowMs);
    expect(q.offer({ text: 'WOW!', colour: '', ms: 700, rank: 1 })).toBe(true);
  });

  it('a waiting banner goes stale; clearing only removes a chain word', () => {
    const q = new BannerQueue();
    q.offer({ text: 'BOSS!', colour: '', ms: 3000, rank: 3 });
    q.offer({ text: 'PERFECT!', colour: '', ms: 500, rank: 2 });
    q.tick(BANNER.staleMs + 10);
    expect(q.waiting).toBe(0);
    q.offer({ text: '', colour: '', ms: 1, rank: 1 });
    expect(q.current?.text).toBe('BOSS!');
  });
});
