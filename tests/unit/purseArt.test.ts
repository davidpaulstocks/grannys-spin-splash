import { existsSync, readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import {
  PURSE_ART,
  PURSE_ART_DIR,
  PURSE_CHEST_BODY,
  PURSE_GIFT_BASE_AT,
  PURSE_GIFT_LID_AT,
} from '../../src/scenes/carnival/purse/purseArt.data';

/** The canvas size of a WebP file (its VP8X, VP8L or VP8 header). */
function webpSize(path: string): { w: number; h: number } {
  const b = readFileSync(path);
  const chunk = b.toString('ascii', 12, 16);
  if (chunk === 'VP8X') return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) };
  if (chunk === 'VP8L') {
    const bits = b.readUInt32LE(21);
    return { w: 1 + (bits & 0x3fff), h: 1 + ((bits >> 14) & 0x3fff) };
  }
  return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
}

type PurseKey = keyof typeof PURSE_ART;

/** What tools/launcherkit/out/purse.json holds that this test reads (written by cut-purse.py). */
interface PurseRecord {
  files: Record<string, { w: number; h: number; kb: number }>;
  chest: {
    body: { px: [number, number, number, number]; share: [number, number, number, number] };
    canvas: { width: number; height: number };
  };
  gift: { lidAt: [number, number]; baseAt: [number, number]; baseBottom: number };
}

/** The size caps, in KB, that tools/launcherkit/cut-purse.py keeps each picture under (docs/PURSE_ART.md). */
const CAP_KB: Record<PurseKey, number> = {
  chest1: 30,
  chest2: 30,
  chest3: 30,
  chest4: 30,
  chest5: 30,
  chestIcon: 6,
  coinStack: 8,
  goldBar: 8,
  moneyBag: 8,
  giftClosed: 20,
  giftLid: 14,
  giftBase: 14,
};
const KEYS = Object.keys(PURSE_ART) as PurseKey[];
const CHESTS: PurseKey[] = ['chest1', 'chest2', 'chest3', 'chest4', 'chest5'];
const BITS: PurseKey[] = ['coinStack', 'goldBar', 'moneyBag'];
const file = (k: PurseKey): string => `public/${PURSE_ART[k].path}`;
const kb = (k: PurseKey): number => readFileSync(file(k)).length / 1024;

describe('the gold purse: the cut pictures', () => {
  it('has every picture the data names, in the purse folder, under a key of its own', () => {
    expect(KEYS).toHaveLength(12);
    const keys = new Set<string>();
    for (const k of KEYS) {
      const f = PURSE_ART[k];
      expect(existsSync(file(k)), k).toBe(true);
      expect(f.path.startsWith(`${PURSE_ART_DIR}/`), k).toBe(true);
      expect(f.path.endsWith('.webp'), k).toBe(true);
      expect(f.key.startsWith('purse_'), k).toBe(true);
      keys.add(f.key);
    }
    expect(keys.size).toBe(KEYS.length);
  });

  it('has every picture at the pixel size the data names', () => {
    for (const k of KEYS) {
      expect(webpSize(file(k)), k).toEqual({ w: PURSE_ART[k].w, h: PURSE_ART[k].h });
    }
  });

  it('keeps every picture under its cap (tools/launcherkit/cut-purse.py)', () => {
    for (const k of KEYS) expect(kb(k), k).toBeLessThanOrEqual(CAP_KB[k]);
  });

  it('cuts each set at the width or side the brief asks, never shrunk to fit a cap', () => {
    for (const k of CHESTS) expect(PURSE_ART[k].w, k).toBe(320);
    expect(PURSE_ART.chestIcon.w).toBe(96);
    for (const k of BITS) expect(Math.max(PURSE_ART[k].w, PURSE_ART[k].h), k).toBe(128);
    expect(PURSE_ART.giftClosed.w).toBe(256);
  });

  it('puts all five chest states on one canvas', () => {
    const { w, h } = PURSE_ART.chest1;
    for (const k of CHESTS) expect({ w: PURSE_ART[k].w, h: PURSE_ART[k].h }, k).toEqual({ w, h });
  });

  it('puts the chest body low on the canvas, its feet on the bottom edge, inside its sides', () => {
    const { w, h } = PURSE_ART.chest3;
    const [l, t, r, b] = PURSE_CHEST_BODY;
    expect(l).toBeGreaterThan(0);
    expect(l).toBeLessThan(r);
    expect(r).toBeLessThan(w);
    expect(b).toBe(h);
    // The open lid and the heap of coins are above the body.
    expect(t).toBeGreaterThan(0.3 * h);
    expect(t).toBeLessThan(0.6 * h);
    expect((r - l) / w).toBeGreaterThan(0.6);
  });

  it('lays the lid over the closed present and the base on its bottom line', () => {
    const closed = PURSE_ART.giftClosed;
    const lid = PURSE_ART.giftLid;
    const base = PURSE_ART.giftBase;
    const [lx, ly] = PURSE_GIFT_LID_AT;
    const [bx, by] = PURSE_GIFT_BASE_AT;
    // The lid is the closed present's own width (one scale) and over its own left and right edges, lifted clear.
    expect(lid.w).toBe(closed.w);
    expect(Math.abs(lx)).toBeLessThanOrEqual(1);
    expect(ly).toBeLessThan(0);
    // The lid hangs above the box: its middle is above the box's top, and the two outlines share at most a
    // sliver of height (the box's ribbon ends rise beside the lid's lowest corner).
    expect(ly + lid.h / 2).toBeLessThan(by);
    expect(Math.max(0, ly + lid.h - by)).toBeLessThan(0.1 * lid.h);
    // The base keeps the closed present's bottom line, within a pixel...
    expect(by).toBeGreaterThan(0);
    expect(by).toBeLessThan(closed.h);
    expect(Math.abs(by + base.h - closed.h)).toBeLessThanOrEqual(1);
    // ...and is the closed present's box, centred on it, wider only by the ribbon ends curling out.
    expect(bx).toBeLessThan(0);
    expect(bx + base.w).toBeGreaterThan(closed.w);
    expect(Math.abs(bx + base.w / 2 - closed.w / 2)).toBeLessThanOrEqual(3);
  });
});

describe('the gold purse: the record and the data file agree', () => {
  const rec = JSON.parse(readFileSync('tools/launcherkit/out/purse.json', 'utf8')) as PurseRecord;

  it("records every picture's size and weight as the file has them", () => {
    for (const k of KEYS) {
      const name = PURSE_ART[k].path.split('/').pop() ?? '';
      const r = rec.files[name];
      expect(r, name).toBeDefined();
      expect({ w: r?.w, h: r?.h }, name).toEqual({ w: PURSE_ART[k].w, h: PURSE_ART[k].h });
      expect(kb(k), name).toBeCloseTo(r?.kb ?? -1, 1);
    }
  });

  it('records the chest canvas, the body and the burst as the data file has them', () => {
    expect(rec.chest.canvas).toEqual({ width: PURSE_ART.chest1.w, height: PURSE_ART.chest1.h });
    expect(rec.chest.body.px).toEqual([...PURSE_CHEST_BODY]);
    expect(rec.gift.lidAt).toEqual([...PURSE_GIFT_LID_AT]);
    expect(rec.gift.baseAt).toEqual([...PURSE_GIFT_BASE_AT]);
    expect(Math.abs(rec.gift.baseBottom)).toBeLessThanOrEqual(1);
  });

  it('records the body as shares of the canvas, in step with its pixels', () => {
    const { w, h } = PURSE_ART.chest1;
    const [l, t, r, b] = PURSE_CHEST_BODY;
    const [sl, st, sr, sb] = rec.chest.body.share;
    expect(sl).toBeCloseTo(l / w, 2);
    expect(st).toBeCloseTo(t / h, 2);
    expect(sr).toBeCloseTo(r / w, 2);
    expect(sb).toBeCloseTo(b / h, 2);
    for (const s of rec.chest.body.share) {
      expect(s).toBeGreaterThanOrEqual(0);
      expect(s).toBeLessThanOrEqual(1);
    }
  });
});
