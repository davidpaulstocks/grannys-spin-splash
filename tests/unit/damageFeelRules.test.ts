import { describe, expect, it } from 'vitest';

import {
  BREAK,
  FLASH,
  IMPACT,
  KNOCK,
  LOOM,
  LOW,
  MOTION,
  SHAKE,
  SLAM,
  type ImpactKind,
} from '../../src/scenes/carnival/jeopardy/damageFeel.data';
import {
  FlashGate,
  addTrauma,
  capRed,
  decayTrauma,
  edgePulse,
  edgeWeights,
  feelOverride,
  frameAlpha,
  halfPose,
  heartbeat,
  hitStopFor,
  impactKind,
  loomProgress,
  loomScale,
  lowEdgeAlpha,
  motionScale,
  nearestEdge,
  punchOffset,
  rigKnock,
  rowShake,
  shadowLook,
  shakeAmount,
  shakePose,
  slamPose,
  stripAlpha,
  traumaMs,
  wander,
} from '../../src/scenes/carnival/jeopardy/damageFeelRules';

const KINDS: ImpactKind[] = ['minion', 'boss', 'ko'];
const VIEW = { left: 280, right: 1000, top: -280, bottom: 1000 };

describe('the shake: trauma that decays', () => {
  it('adds up and never passes 1', () => {
    expect(addTrauma(0, 0.65)).toBeCloseTo(0.65);
    expect(addTrauma(0.65, 0.65)).toBe(1);
    expect(addTrauma(0.3, -5)).toBeCloseTo(0.3);
    expect(addTrauma(Number.NaN, 0.2)).toBeCloseTo(0.2);
  });
  it('drains steadily to nothing and stays there', () => {
    let t = 1;
    let last = t;
    for (let i = 0; i < 60; i++) {
      t = decayTrauma(t, 1 / 60);
      expect(t).toBeLessThanOrEqual(last);
      expect(t).toBeGreaterThanOrEqual(0);
      last = t;
    }
    expect(t).toBe(0);
    expect(decayTrauma(0, 1)).toBe(0);
    expect(decayTrauma(0.5, -1)).toBeCloseTo(0.5);
  });
  it('every hit shakes for 250 to 400 ms', () => {
    for (const k of KINDS) {
      const ms = traumaMs(IMPACT[k].trauma);
      expect(ms).toBeGreaterThanOrEqual(250);
      expect(ms).toBeLessThanOrEqual(400);
    }
  });
  it('the shake is the square of the trauma, so a small hit is far smaller than a big one', () => {
    expect(shakeAmount(0.5)).toBeCloseTo(0.25);
    expect(shakeAmount(1)).toBe(1);
    expect(shakeAmount(0)).toBe(0);
    expect(shakeAmount(IMPACT.minion.trauma)).toBeLessThan(shakeAmount(IMPACT.boss.trauma));
  });
  it('the wander stays between -1 and 1', () => {
    for (let i = 0; i < 4000; i++) {
      const v = wander(i * 0.0037, SHAKE.hzX, 1.3);
      expect(Math.abs(v)).toBeLessThanOrEqual(1 + 1e-9);
    }
  });
  it('offsets and roll never pass their caps, whatever the trauma, time or motion', () => {
    for (const motion of [0, MOTION.reduced, MOTION.lowPower, MOTION.full, MOTION.overrideMax]) {
      for (const trauma of [0, 0.2, 0.65, 0.9, 1, 7]) {
        for (let i = 0; i < 400; i++) {
          const p = shakePose(trauma, i * 0.0041, motion);
          expect(Math.abs(p.x)).toBeLessThanOrEqual(SHAKE.maxOffsetPx * motion + 1e-9);
          expect(Math.abs(p.y)).toBeLessThanOrEqual(SHAKE.maxOffsetPx * motion + 1e-9);
          expect(Math.abs(p.roll)).toBeLessThanOrEqual(SHAKE.maxRollRad * motion + 1e-9);
        }
      }
    }
  });
  it('no trauma and no motion are both perfectly still', () => {
    expect(shakePose(0, 1.23, 1)).toEqual({ x: 0, y: 0, roll: 0 });
    expect(shakePose(1, 1.23, 0)).toEqual({ x: 0, y: 0, roll: 0 });
  });
  it('a phone rolls less and reduced motion does not roll at all', () => {
    let desk = 0;
    let phone = 0;
    for (let i = 0; i < 300; i++) {
      desk = Math.max(desk, Math.abs(shakePose(1, i * 0.005, 1, false).roll));
      phone = Math.max(phone, Math.abs(shakePose(1, i * 0.005, 1, true).roll));
      expect(shakePose(1, i * 0.005, MOTION.reduced, false).roll).toBe(0);
    }
    expect(phone).toBeLessThan(desk);
    expect(phone).toBeGreaterThan(0);
  });
  it('the punch starts at its full size, swings back and is over', () => {
    expect(punchOffset(0, 24, 1)).toBeCloseTo(24);
    expect(punchOffset(-1, 24, 1)).toBeNull();
    expect(punchOffset(SHAKE.punchMs, 24, 1)).toBeNull();
    for (let ms = 0; ms < SHAKE.punchMs; ms += 5) {
      const v = punchOffset(ms, 24, 1) ?? 0;
      expect(Math.abs(v)).toBeLessThanOrEqual(24 + 1e-9);
    }
    expect(Math.abs(punchOffset(SHAKE.punchMs - 1, 24, 1) ?? 0)).toBeLessThan(0.2);
    expect(punchOffset(0, 24, MOTION.reduced)).toBeCloseTo(6);
  });
});

describe('how much movement a player gets', () => {
  it('a phone gets less, reduced motion a quarter, and a test link overrides both', () => {
    expect(motionScale({ lowPower: false, reducedMotion: false })).toBe(1);
    expect(motionScale({ lowPower: true, reducedMotion: false })).toBe(MOTION.lowPower);
    expect(motionScale({ lowPower: true, reducedMotion: true })).toBe(MOTION.reduced);
    expect(motionScale({ lowPower: false, reducedMotion: true, override: 0 })).toBe(0);
    expect(motionScale({ lowPower: true, reducedMotion: false, override: 99 })).toBe(
      MOTION.overrideMax,
    );
    expect(MOTION.lowPower).toBeLessThan(MOTION.full);
    expect(MOTION.lowPower).toBeGreaterThan(0.5);
  });
  it('reads ?feel= from an address', () => {
    expect(feelOverride('?verb=carnival&feel=0.5')).toBe(0.5);
    expect(feelOverride('?feel=0')).toBe(0);
    expect(feelOverride('?feel=9')).toBe(MOTION.overrideMax);
    expect(feelOverride('?feel=lots')).toBeNull();
    expect(feelOverride('?verb=carnival')).toBeNull();
    expect(feelOverride('?feel=')).toBeNull();
  });
});

describe('the red edge and its limits', () => {
  it('no red is ever more opaque than 0.35', () => {
    expect(FLASH.maxAlpha).toBeLessThanOrEqual(0.35);
    expect(capRed(0.9)).toBe(FLASH.maxAlpha);
    expect(capRed(-1)).toBe(0);
    expect(capRed(Number.NaN)).toBe(0);
    for (const k of KINDS) expect(IMPACT[k].edgeAlpha).toBeLessThanOrEqual(FLASH.maxAlpha);
  });
  it('a pulse rises fast, fades, ends, and never passes the cap even when more is asked', () => {
    let top = 0;
    for (let ms = 0; ms < 2000; ms += 4) {
      const a = edgePulse(ms, 5, IMPACT.ko.edgeMs);
      expect(a).toBeGreaterThanOrEqual(0);
      expect(a).toBeLessThanOrEqual(FLASH.maxAlpha + 1e-9);
      top = Math.max(top, a);
    }
    expect(top).toBeGreaterThan(FLASH.maxAlpha * 0.9);
    expect(edgePulse(-5, 0.3, 350)).toBe(0);
    expect(edgePulse(FLASH.attackMs + 350, 0.3, 350)).toBe(0);
    expect(edgePulse(FLASH.attackMs, 0.3, 350)).toBeCloseTo(0.3);
  });
  it('a plain hit fades in about 350 ms', () => {
    expect(IMPACT.minion.edgeMs).toBe(350);
  });
  it('the edge nearest the hit is whole and the far one is the faintest', () => {
    const bottom = edgeWeights(640, 990, VIEW);
    expect(bottom.bottom).toBe(1);
    expect(bottom.top).toBeCloseTo(FLASH.farWeight, 1);
    expect(bottom.left).toBeCloseTo(bottom.right);
    const left = edgeWeights(290, 360, VIEW);
    expect(left.left).toBe(1);
    expect(left.right).toBeLessThan(left.left);
    for (const w of Object.values(edgeWeights(900, -200, VIEW))) {
      expect(w).toBeGreaterThanOrEqual(FLASH.farWeight - 1e-9);
      expect(w).toBeLessThanOrEqual(1);
    }
  });
  it('the red leans to the nearest edge, and the bottom wins a tie', () => {
    expect(nearestEdge(640, 980, VIEW)).toBe('bottom');
    expect(nearestEdge(640, -270, VIEW)).toBe('top');
    expect(nearestEdge(285, 360, VIEW)).toBe('left');
    expect(nearestEdge(995, 360, VIEW)).toBe('right');
    expect(nearestEdge(640, 360, VIEW)).toBe('bottom');
  });
  it('frame and strip together are exactly the target, and never more than the cap', () => {
    for (const target of [0.05, 0.2, 0.3, 0.35, 0.9]) {
      for (const frame of [0, frameAlpha(target), 0.1, LOW.maxAlpha, 0.34, 0.5]) {
        const strip = stripAlpha(target, frame);
        const both = 1 - (1 - frame) * (1 - strip);
        expect(strip).toBeGreaterThanOrEqual(0);
        if (frame <= FLASH.maxAlpha) expect(both).toBeLessThanOrEqual(FLASH.maxAlpha + 1e-9);
        if (frame < capRed(target)) expect(both).toBeCloseTo(capRed(target), 6);
        else expect(strip).toBe(0);
      }
    }
    expect(frameAlpha(0.35)).toBeCloseTo(0.35 * FLASH.farWeight);
  });
  it('never lets more than three flashes begin in any one second', () => {
    expect(FLASH.maxPerSecond).toBeLessThanOrEqual(3);
    const gate = new FlashGate();
    const granted: number[] = [];
    // A storm of requests: every 20 ms for ten seconds, and bursts at the same instant.
    for (let t = 0; t <= 10000; t += 20) {
      for (let burst = 0; burst < 3; burst++) if (gate.allow(t)) granted.push(t);
    }
    expect(granted.length).toBeGreaterThan(20);
    for (const t of granted) {
      const inWindow = granted.filter((g) => g >= t && g < t + FLASH.windowMs).length;
      expect(inWindow).toBeLessThanOrEqual(FLASH.maxPerSecond);
    }
  });
  it('a calm rhythm is always let through', () => {
    const gate = new FlashGate();
    for (let t = 0; t < 20000; t += 400) expect(gate.allow(t)).toBe(true);
  });
});

describe('one heart left', () => {
  it('the heartbeat is slow and has a tall first bump and a smaller second', () => {
    expect(LOW.periodMs).toBeGreaterThanOrEqual(900);
    expect(heartbeat(LOW.lubAt)).toBeGreaterThan(0.95);
    expect(heartbeat(LOW.dubAt)).toBeGreaterThan(LOW.dubHeight * 0.9);
    expect(heartbeat(LOW.dubAt)).toBeLessThan(heartbeat(LOW.lubAt));
    expect(heartbeat(0.8)).toBeLessThan(0.01);
    expect(heartbeat(1 + LOW.lubAt)).toBeCloseTo(heartbeat(LOW.lubAt));
    for (let p = -1; p < 2; p += 0.003) {
      expect(heartbeat(p)).toBeGreaterThanOrEqual(0);
      expect(heartbeat(p)).toBeLessThanOrEqual(1);
    }
  });
  it('the edge never passes 0.2 and rests almost clear', () => {
    expect(LOW.maxAlpha).toBeLessThanOrEqual(0.2);
    for (let p = 0; p < 1; p += 0.002) {
      expect(lowEdgeAlpha(p)).toBeLessThanOrEqual(LOW.maxAlpha + 1e-9);
      expect(lowEdgeAlpha(p)).toBeGreaterThanOrEqual(LOW.restAlpha - 1e-9);
    }
    expect(lowEdgeAlpha(LOW.lubAt, false)).toBeCloseTo(LOW.restAlpha);
  });
  it('a beat is two swells, so beats and one hit together are within three flashes a second', () => {
    const beatsPerSecond = 1000 / LOW.periodMs;
    expect(beatsPerSecond * 2 + 1).toBeLessThanOrEqual(FLASH.maxPerSecond);
  });
});

describe('the minion looms and slams', () => {
  it('grows from its own size at the play line to the most at the floor, faster at the end', () => {
    expect(loomProgress(400, 500, 900)).toBe(0);
    expect(loomProgress(700, 500, 900)).toBeCloseTo(0.5);
    expect(loomProgress(1200, 500, 900)).toBe(1);
    expect(loomScale(0)).toBe(1);
    expect(loomScale(1)).toBe(LOOM.max);
    expect(loomScale(0.5) - loomScale(0)).toBeLessThan(loomScale(1) - loomScale(0.5));
    let last = 1;
    for (let p = 0; p <= 1; p += 0.02) {
      expect(loomScale(p)).toBeGreaterThanOrEqual(last - 1e-9);
      last = loomScale(p);
    }
  });
  it('the shadow darkens and widens as it nears, and is never fully dark', () => {
    expect(shadowLook(1).alpha).toBeGreaterThan(shadowLook(0).alpha);
    expect(shadowLook(1).scale).toBeGreaterThan(shadowLook(0).scale);
    expect(shadowLook(1).alpha).toBeLessThanOrEqual(LOOM.shadowAlpha);
    expect(shadowLook(1).scale).toBe(1);
  });
  it('lunges, is held flat for the hit-stop, bursts and is gone', () => {
    const hold = IMPACT.minion.hitStopMs;
    expect(slamPose(0, hold)).toMatchObject({ phase: 'in', travel: 0, scaleX: 1, alpha: 1 });
    expect(slamPose(SLAM.inMs - 1, hold).phase).toBe('in');
    const flat = slamPose(SLAM.inMs, hold);
    expect(flat.phase).toBe('hold');
    expect(flat.travel).toBe(1);
    expect(flat.scaleX).toBeGreaterThan(flat.scaleY);
    expect(slamPose(SLAM.inMs + hold - 1, hold).phase).toBe('hold');
    expect(slamPose(SLAM.inMs + hold + 1, hold).phase).toBe('burst');
    expect(slamPose(SLAM.inMs + hold + SLAM.burstMs, hold).phase).toBe('done');
    let last = 0;
    for (let ms = 0; ms < SLAM.inMs; ms += 5) {
      const p = slamPose(ms, hold);
      expect(p.travel).toBeGreaterThanOrEqual(last);
      last = p.travel;
    }
  });
  it('the whole slam is quick: under half a second from the floor to gone', () => {
    expect(SLAM.inMs + IMPACT.ko.hitStopMs + SLAM.burstMs).toBeLessThan(500);
  });
});

describe('what kind of hit it is', () => {
  it('the last heart is the biggest, a staged minion is a minion, an unstaged hit with a villain up is his', () => {
    expect(impactKind(true, 'minion', true)).toBe('ko');
    expect(impactKind(false, 'minion', true)).toBe('minion');
    expect(impactKind(false, null, true)).toBe('boss');
    expect(impactKind(false, null, false)).toBe('minion');
  });
  it('the villain hits harder than his minion, and the knock-out hardest, in every measure', () => {
    for (const key of [
      'trauma',
      'punchPx',
      'hitStopMs',
      'decal',
      'shards',
      'knock',
      'thump',
    ] as const) {
      expect(IMPACT.boss[key]).toBeGreaterThan(IMPACT.minion[key]);
      expect(IMPACT.ko[key]).toBeGreaterThan(IMPACT.boss[key]);
    }
    expect(IMPACT.boss.duck).toBeLessThan(IMPACT.minion.duck);
  });
  it('a hit-stop is short: 60 to 90 ms, and never over 120 even for the knock-out', () => {
    expect(hitStopFor('minion')).toBeGreaterThanOrEqual(60);
    expect(hitStopFor('boss')).toBeLessThanOrEqual(90);
    expect(hitStopFor('ko')).toBeLessThanOrEqual(120);
  });
  it('a buzz is short and never a long rattle', () => {
    for (const k of KINDS) {
      const total = IMPACT[k].vibrate.reduce((a, b) => a + b, 0);
      expect(total).toBeLessThanOrEqual(300);
      expect(IMPACT[k].vibrate.length % 2).toBe(1);
    }
  });
});

describe("Granny's hands and the broken heart", () => {
  it('the hands are shoved down and wobble back to rest', () => {
    const first = rigKnock(0, 1);
    expect(first?.downPx).toBeCloseTo(KNOCK.downPx);
    expect(first?.tiltRad).toBeCloseTo(0);
    expect(rigKnock(KNOCK.ms, 1)).toBeNull();
    expect(rigKnock(-1, 1)).toBeNull();
    expect(rigKnock(10, 0)).toBeNull();
    for (let ms = 0; ms < KNOCK.ms; ms += 4) {
      const p = rigKnock(ms, 1.8);
      expect(p).not.toBeNull();
      expect(Math.abs(p?.downPx ?? 0)).toBeLessThanOrEqual(KNOCK.downPx * 1.8 + 1e-9);
      expect(Math.abs(p?.tiltRad ?? 0)).toBeLessThanOrEqual(KNOCK.tiltRad * 1.8 + 1e-9);
      expect(p?.squash ?? 0).toBeLessThanOrEqual(KNOCK.squash + 1e-9);
      expect(p?.squash ?? 0).toBeGreaterThanOrEqual(0);
    }
    expect(Math.abs(rigKnock(KNOCK.ms - 1, 1)?.downPx ?? 0)).toBeLessThan(1.5);
    expect((rigKnock(40, 1.8)?.downPx ?? 0) > (rigKnock(40, 1)?.downPx ?? 0)).toBe(true);
  });
  it('the halves fly apart, rise, fall and are gone', () => {
    const l = halfPose(200, -1);
    const r = halfPose(200, 1);
    expect(l?.x).toBeLessThan(0);
    expect(r?.x).toBeGreaterThan(0);
    expect(l?.y).toBeCloseTo(r?.y ?? 0);
    expect(halfPose(60, 1)?.y).toBeLessThan(0);
    expect(halfPose(BREAK.lifeMs - 1, 1)?.y).toBeGreaterThan(0);
    expect(halfPose(BREAK.lifeMs, 1)).toBeNull();
    expect(halfPose(0, 1)).toMatchObject({ x: 0, alpha: 1 });
    expect(Math.abs(halfPose(200, 1, 2)?.x ?? 0)).toBeCloseTo(2 * Math.abs(r?.x ?? 0));
  });
  it('the row shudders a few px and stops', () => {
    for (let ms = 0; ms < BREAK.rowShakeMs; ms += 3)
      expect(Math.abs(rowShake(ms))).toBeLessThanOrEqual(BREAK.rowShakePx + 1e-9);
    expect(rowShake(BREAK.rowShakeMs)).toBe(0);
    expect(rowShake(-1)).toBe(0);
  });
});
