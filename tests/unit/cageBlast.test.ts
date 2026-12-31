import { describe, expect, it } from 'vitest';

import { bigWinLayout } from '../../src/scenes/carnival/reward/bigwin/bigwinLayout';
import { BIG_WIN, winMarks } from '../../src/scenes/carnival/reward/bigwin/bigwinRules';
import {
  BLAST,
  cagePose,
  friendPose,
  piecePose,
  shardPose,
  sinceBlast,
} from '../../src/scenes/carnival/reward/bigwin/blastRules';
import { PRESS } from '../../src/scenes/carnival/reward/reward.data';

const spot = (x: number, y: number, h: number) => ({ x, y, h });
const CORNER = spot(80, 90, 100);
const STAGE = spot(640, 400, 480);
const TADA = spot(640, 420, 430);
const ASIDE = spot(500, 420, 300);
const PIP = spot(700, 700, 40);

describe('the cage’s explosion', () => {
  it('flies to the middle, is telegraphed, stops for no more than 120 ms and gives the friend the stage', () => {
    expect(BLAST.bigMs - BLAST.fromMs).toBeLessThanOrEqual(220);
    expect(BLAST.atMs - BLAST.bigMs).toBeGreaterThanOrEqual(150);
    expect(BLAST.atMs - BLAST.bigMs).toBeLessThanOrEqual(250);
    expect(BLAST.stopMs).toBeLessThanOrEqual(120);
    expect(BLAST.tadaEndMs - BLAST.landMs).toBeGreaterThanOrEqual(600);
    // No press can jump over it.
    expect(PRESS.winGuardMs).toBeGreaterThan(BLAST.landMs);
    expect(BIG_WIN.goldFromMs).toBeGreaterThanOrEqual(BLAST.tadaEndMs);
  });

  it('takes the cage from its corner to the stage, growing, then gold, then white', () => {
    expect(cagePose(0, CORNER, STAGE, true)).toMatchObject({ x: 80, y: 90, h: 100, gold: 0 });
    const big = cagePose(BLAST.bigMs, CORNER, STAGE, true);
    expect(big.x).toBeCloseTo(STAGE.x);
    expect(big.h).toBeCloseTo(STAGE.h);
    expect(cagePose(BLAST.atMs, CORNER, STAGE)).toMatchObject({ gold: 1, white: 1 });
  });

  it('holds still for the hit-stop, then throws the pieces out and lets them go', () => {
    expect(sinceBlast(BLAST.atMs - 1)).toBeLessThan(0);
    expect(sinceBlast(BLAST.atMs + BLAST.stopMs - 1)).toBe(0);
    expect(sinceBlast(BLAST.atMs + BLAST.stopMs + 50)).toBe(50);
    expect(piecePose(-1, 0, 200, 400).dx).toBeLessThan(-300);
    expect(piecePose(1, 0, 200, 400).dx).toBeGreaterThan(300);
    expect(piecePose(1, 0, 200, 400).scale).toBeGreaterThan(1.2);
    expect(piecePose(1, 1, BLAST.piecesMs, 400).alpha).toBe(0);
    expect(shardPose(3, 22, BLAST.piecesMs, 400).alpha).toBe(0);
  });
});

describe('the friend', () => {
  const at = (t: number, first = false) =>
    friendPose(t, winMarks(first), CORNER, STAGE, { tada: TADA, aside: ASIDE, pip: PIP });

  it('rides in the cage, lands front and centre with a squash, and stays there', () => {
    expect(at(0).h).toBeLessThan(CORNER.h);
    expect(at(BLAST.bigMs).h).toBeGreaterThan(250);
    const landed = at(BLAST.landMs);
    expect(landed.x).toBe(TADA.x);
    expect(landed.sy).toBeLessThan(0.8);
    for (let t = BLAST.landMs; t < BLAST.tadaEndMs; t += 40)
      expect(at(t)).toMatchObject({ x: TADA.x, h: TADA.h, on: true });
  });

  it('goes into the pip, at a first win by way of the blaster’s side', () => {
    const last = at(winMarks(false).pipMs - 0.01);
    expect(last.x).toBeCloseTo(PIP.x, 0);
    expect(last.h).toBeCloseTo(PIP.h, 0);
    expect(at(winMarks(false).pipMs).on).toBe(false);
    expect(at(winMarks(false).pipMs, true).x).toBe(ASIDE.x);
  });

  it('never jumps: no step of 5 ms moves it far, but for the hit-stop’s own', () => {
    for (const first of [false, true])
      for (let t = BLAST.atMs + BLAST.stopMs; t < winMarks(first).pipMs - 5; t += 5) {
        const [a, b] = [at(t, first), at(t + 5, first)];
        const feet = (p: typeof a) => p.y + (p.h * p.sy) / 2;
        expect(Math.hypot(a.x - b.x, feet(a) - feet(b))).toBeLessThan(40);
      }
  });
});

describe('its place on the stage', () => {
  it.each([
    { left: 0, top: 0, width: 1280, height: 720, portrait: false },
    { left: 280, top: -419, width: 720, height: 1558, portrait: true },
    { left: 120, top: -280, width: 1040, height: 1280, portrait: true },
  ])('is big, central and clear of the HUD and her launcher ($width x $height)', (v) => {
    const l = bigWinLayout(v, null);
    for (const s of [l.cage, l.tada]) {
      expect(s.x).toBe(v.left + v.width / 2);
      expect(s.h).toBeGreaterThan(v.height * 0.28);
      expect(s.y - s.h / 2).toBeGreaterThanOrEqual(v.top + 90);
      expect(s.y + s.h / 2).toBeLessThan(l.tadaNameY);
    }
  });
});
