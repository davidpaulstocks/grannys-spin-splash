import { describe, expect, it } from 'vitest';

import {
  CHAR_HEIGHT_PER_R,
  DISC_CLEAR,
  DURATION_S,
  FULL_PLAY,
  KIND_FROM_PLACE,
  SWOOP_FIRST_MS,
  SWOOP_GAP_MS,
  ZONE_SHRINK,
} from '../../src/scenes/carnival/rails/swoop.data';
import {
  chooseSwoop,
  durationFor,
  entryPoint,
  hitPlay,
  hitsNeeded,
  isFull,
  isSwooperId,
  kindsFor,
  leadPoint,
  nextGapMs,
  pickIcon,
  pickKind,
  planSwoop,
  playDown,
  playUp,
  swooperId,
  swoopAt,
  swoopHitRadius,
  swoopRadius,
  wantsSecond,
  winPay,
  type SwoopKind,
} from '../../src/scenes/carnival/rails/swoopRules';

const BOX = { left: 0, right: 1280, top: 70, bottom: 600 };
const EDGE = { left: 0, right: 1280 };
const TALL = { left: 0, right: 720, top: 150, bottom: 1150 };
const TALL_EDGE = { left: 0, right: 720 };

function rngOf(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

describe('swoop rules', () => {
  it('never picks the same shape twice in a row, whatever the place', () => {
    const rng = rngOf(7);
    for (const idx of [0, 3, 6, 12, 24]) {
      let prev: SwoopKind | null = null;
      for (let i = 0; i < 200; i++) {
        const k = pickKind(prev, idx, rng);
        expect(k).not.toBe(prev);
        expect(kindsFor(idx)).toContain(k);
        prev = k;
      }
    }
  });

  it('opens more shapes later in the journey', () => {
    expect(kindsFor(0).sort()).toEqual(['dive', 'sine']);
    expect(kindsFor(24)).toHaveLength(Object.keys(KIND_FROM_PLACE).length);
  });

  it('never repeats the character and always stays in range', () => {
    const rng = rngOf(3);
    let prev = 2;
    for (let i = 0; i < 300; i++) {
      const n = pickIcon(prev, 6, rng);
      expect(n).not.toBe(prev);
      expect(n).toBeGreaterThanOrEqual(0);
      expect(n).toBeLessThan(6);
      prev = n;
    }
  });

  it('play: exactly hitsNeeded hits reach full, one fewer does not', () => {
    for (const idx of [0, 2, 3, 11, 12, 24]) {
      const n = hitsNeeded(idx);
      let s = 0;
      for (let i = 0; i < n - 1; i++) s = playUp(s, idx);
      expect(isFull(s)).toBe(false);
      s = playUp(s, idx);
      expect(isFull(s)).toBe(true);
      expect(hitPlay(idx) * n).toBeGreaterThan(FULL_PLAY);
    }
    expect(hitsNeeded(0)).toBe(2);
    expect(hitsNeeded(5)).toBe(3);
    expect(hitsNeeded(20)).toBe(4);
  });

  it('play fades to zero and no further', () => {
    expect(playDown(5, 10)).toBe(0);
    expect(playDown(50, 1)).toBeLessThan(50);
  });

  it('pays more in later places', () => {
    expect(winPay(20)).toBeGreaterThan(winPay(0));
  });

  it('timing: first swoop about ten seconds after the 14 s opening wave, gaps within range', () => {
    expect(SWOOP_FIRST_MS).toBe(24000);
    const rng = rngOf(11);
    for (let i = 0; i < 100; i++) {
      const g = nextGapMs(rng);
      expect(g).toBeGreaterThanOrEqual(SWOOP_GAP_MS[0]);
      expect(g).toBeLessThanOrEqual(SWOOP_GAP_MS[1]);
    }
  });

  it('crossings take about three to four seconds and quicken later', () => {
    const rng = rngOf(5);
    for (let i = 0; i < 60; i++) {
      const d = durationFor(0, rng);
      expect(d).toBeGreaterThanOrEqual(DURATION_S[0]);
      expect(d).toBeLessThanOrEqual(DURATION_S[1]);
    }
    expect(durationFor(24, () => 0.5)).toBeLessThan(durationFor(0, () => 0.5));
  });

  it('a second swooper only comes in later places, and rarely', () => {
    const rng = rngOf(2);
    for (let i = 0; i < 50; i++) expect(wantsSecond(2, rng)).toBe(false);
    let n = 0;
    for (let i = 0; i < 1000; i++) if (wantsSecond(20, rng)) n++;
    expect(n).toBeGreaterThan(100);
    expect(n).toBeLessThan(350);
  });

  it('hit radius is generous even for the smallest disc', () => {
    expect(swoopHitRadius(swoopRadius(300, 300))).toBeGreaterThanOrEqual(80);
    expect(swoopRadius(1280, 500)).toBeGreaterThanOrEqual(2.1 * 62);
    expect(swoopRadius(720, 1000)).toBeGreaterThan(100);
  });

  it('ids are recognised as swoopers', () => {
    expect(isSwooperId(swooperId(0))).toBe(true);
    expect(isSwooperId(swooperId(12345))).toBe(true);
    expect(isSwooperId(-8001)).toBe(false);
    expect(isSwooperId(5)).toBe(false);
  });

  for (const [name, box, edge] of [
    ['wide', BOX, EDGE],
    ['upright', TALL, TALL_EDGE],
  ] as const) {
    describe(`every path (${name})`, () => {
      const kinds = Object.keys(KIND_FROM_PLACE) as SwoopKind[];
      for (const kind of kinds) {
        it(`${kind}: enters and leaves beyond the edges and stays in the stage`, () => {
          const rng = rngOf(kind.length * 31);
          for (let i = 0; i < 25; i++) {
            const dir = i % 2 === 0 ? 1 : -1;
            const plan = planSwoop(
              kind,
              dir,
              box,
              edge,
              i % 25,
              swoopRadius(box.right - box.left, box.bottom - box.top),
              rng,
              box.bottom,
            );
            if (!plan) continue;
            const a = swoopAt(plan, 0);
            const b = swoopAt(plan, 1);
            const lo = Math.min(a.x, b.x);
            const hi = Math.max(a.x, b.x);
            expect(lo).toBeLessThan(edge.left - plan.r * 0.5);
            expect(hi).toBeGreaterThan(edge.right + plan.r * 0.5);
            expect(Math.sign(b.x - a.x)).toBe(dir);
            for (let k = 0; k <= 60; k++) {
              const p = swoopAt(plan, k / 60);
              if (p.x < edge.left || p.x > edge.right) continue;
              expect(p.y).toBeGreaterThan(box.top);
              expect(p.y).toBeLessThan(box.bottom);
            }
            const e = entryPoint(plan, edge);
            expect(e.x).toBeGreaterThanOrEqual(edge.left);
            expect(e.x).toBeLessThanOrEqual(edge.right);
          }
        });
      }

      it('the loop really loops (x moves backward somewhere)', () => {
        const rng = rngOf(99);
        const plan = planSwoop(
          'loop',
          1,
          box,
          edge,
          12,
          swoopRadius(box.right - box.left, box.bottom - box.top),
          rng,
          box.bottom,
        );
        expect(plan).not.toBeNull();
        if (!plan) return;
        let back = false;
        let last = swoopAt(plan, 0).x;
        for (let k = 1; k <= 400; k++) {
          const x = swoopAt(plan, k / 400).x;
          if (x < last - 1e-6) back = true;
          last = x;
        }
        expect(back).toBe(true);
      });
    });
  }

  it('chooseSwoop avoids zones and returns null when the stage is full of them', () => {
    const rng = rngOf(4);
    const zone = { x: 640, y: 300, r: 250 };
    for (let i = 0; i < 20; i++) {
      const plan = chooseSwoop(null, 4, BOX, EDGE, [zone], rng);
      if (!plan) continue;
      for (let k = 0; k <= 40; k++) {
        const p = swoopAt(plan, k / 40);
        if (p.x < 0 || p.x > 1280) continue;
        expect(Math.hypot(p.x - zone.x, p.y - zone.y)).toBeGreaterThan(
          zone.r * ZONE_SHRINK + plan.r * DISC_CLEAR - 25,
        );
      }
    }
    const everywhere = [{ x: 640, y: 330, r: 2000 }];
    expect(chooseSwoop(null, 4, BOX, EDGE, everywhere, rng)).toBeNull();
  });

  it('chooseSwoop never repeats the previous shape', () => {
    const rng = rngOf(8);
    let prev: SwoopKind | null = null;
    for (let i = 0; i < 40; i++) {
      const plan = chooseSwoop(prev, 12, BOX, EDGE, [], rng);
      expect(plan).not.toBeNull();
      if (!plan) return;
      expect(plan.kind).not.toBe(prev);
      prev = plan.kind;
    }
  });

  it('the lead point is ahead of the character along its path, and on it', () => {
    const rng = rngOf(21);
    const plan = planSwoop('sine', 1, BOX, EDGE, 0, 150, rng, BOX.bottom);
    expect(plan).not.toBeNull();
    if (!plan) return;
    const muzzle = { x: 640, y: 640 };
    const u = 0.4;
    const now = swoopAt(plan, u);
    const lead = leadPoint(plan, u, 1 / plan.durS, muzzle);
    expect(lead.x).toBeGreaterThan(now.x);
    const tau = Math.hypot(lead.x - muzzle.x, lead.y - muzzle.y) / 2600;
    const there = swoopAt(plan, u + tau / plan.durS);
    expect(Math.hypot(there.x - lead.x, there.y - lead.y)).toBeLessThan(40);
  });

  it('the character never reaches the blaster, and a crossing is found on the real stage (all but the odd try)', () => {
    const cases = [
      { box: { left: 0, right: 1280, top: 70, bottom: 570 }, edge: EDGE, floor: 465 },
      {
        box: { left: 280, right: 1000, top: -349, bottom: 989 },
        edge: { left: 280, right: 1000 },
        floor: 540,
      },
    ];
    const zones = [
      { x: 640, y: 680, r: 200 },
      { x: 1184, y: 150, r: 150 },
      { x: 190, y: 175, r: 132 },
    ];
    for (const c of cases) {
      const rng = rngOf(77);
      let prev: SwoopKind | null = null;
      let none = 0;
      const msgs: string[] = [];
      for (let i = 0; i < 60; i++) {
        const plan = chooseSwoop(prev, (i * 5) % 25, c.box, c.edge, zones, rng, c.floor);
        if (!plan) {
          none++;
          msgs.push(`${c.floor}/${(i * 5) % 25}/${prev}`);
          continue;
        }
        prev = plan.kind;
        for (let k = 0; k <= 60; k++) {
          const p = swoopAt(plan, k / 60);
          if (p.x < c.edge.left || p.x > c.edge.right) continue;
          expect(p.y + plan.r * (CHAR_HEIGHT_PER_R / 2)).toBeLessThanOrEqual(c.floor + 1);
        }
      }
      expect(none, msgs.join(' ')).toBeLessThanOrEqual(2);
    }
  });
});
