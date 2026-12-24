import { describe, expect, it } from 'vitest';

import { ARC } from '../../src/scenes/carnival/arc.data';
import {
  FLINCH_MS,
  GLARE_MS,
  OPEN_TIMES,
  POSE,
  REPEAT_STAGE_MAX_MS,
  SHORT_STAGE_MAX_MS,
  SUNSET,
  WAVES_LEAD_MS,
  type OpenKind,
} from '../../src/scenes/carnival/coldopen/coldOpen.data';
import {
  plateK,
  shadowAlpha,
  shadowOut,
  sunsetAlpha,
  villainPose,
} from '../../src/scenes/carnival/coldopen/coldOpenPose';
import {
  afterFlingRows,
  arcClockMs,
  beatOf,
  beatStarts,
  cageFlightK,
  hitOpen,
  holdsWaves,
  wavesFromMs,
  lendLeftMs,
  newOpen,
  onStage,
  openKind,
  stageMs,
  stepOpen,
  type OpenBeat,
  type OpenState,
} from '../../src/scenes/carnival/coldopen/coldOpenRules';
import { markOpenSeen, openSeen, resetOpenSeen } from '../../src/scenes/carnival/coldopen/openSeen';

const STEP = 16;
const KINDS: OpenKind[] = ['full', 'short', 'repeat'];
const ORDER: OpenBeat[] = ['arrive', 'menace', 'fling', 'retreat', 'linger', 'done'];

interface Run {
  s: OpenState;
  /** Ms of real time at which each thing happened (null: never). */
  landed: number | null;
  flung: number | null;
  retreating: number | null;
  gone: number | null;
  done: number | null;
  beats: OpenBeat[];
}

/** Plays a warning for `untilMs`, pressing at `pressAt` and splashing him at each of `hitsAt` (real ms). */
function run(
  kind: OpenKind,
  untilMs: number,
  pressAt: number | null = null,
  hitsAt: number[] = [],
): Run {
  const s = newOpen(kind);
  const r: Run = {
    s,
    landed: null,
    flung: null,
    retreating: null,
    gone: null,
    done: null,
    beats: [beatOf(s)],
  };
  for (let t = 0; t < untilMs; t += STEP) {
    for (const at of hitsAt) if (t <= at && at < t + STEP) hitOpen(s);
    const ev = stepOpen(s, STEP, pressAt !== null && t <= pressAt && pressAt < t + STEP, false);
    const now = t + STEP;
    if (ev.landed) r.landed = now;
    if (ev.flung) r.flung = now;
    if (ev.retreating) r.retreating = now;
    if (ev.gone) r.gone = now;
    if (ev.done) r.done = now;
    const beat = beatOf(s);
    if (beat !== r.beats[r.beats.length - 1]) r.beats.push(beat);
  }
  return r;
}

describe('cold open: the timing of the warning', () => {
  it('runs its beats in order, each once, and ends by itself', () => {
    for (const kind of KINDS) {
      const r = run(kind, 8000);
      expect(r.beats).toEqual(ORDER);
      expect(r.landed).not.toBeNull();
      expect(r.flung).not.toBeNull();
      expect(r.retreating).not.toBeNull();
      expect(r.gone).not.toBeNull();
      expect(r.done).not.toBeNull();
      expect(r.landed ?? 0).toBeLessThan(r.flung ?? 0);
      expect(r.flung ?? 0).toBeLessThan(r.retreating ?? 0);
      expect(r.retreating ?? 0).toBeLessThan(r.gone ?? 0);
      expect(r.gone ?? 0).toBeLessThan(r.done ?? 0);
    }
  });

  it('holds the stage for at most 2.5 s in a later world, and less in a world met again', () => {
    expect(stageMs(OPEN_TIMES.short)).toBeLessThanOrEqual(SHORT_STAGE_MAX_MS);
    expect(SHORT_STAGE_MAX_MS).toBeLessThanOrEqual(2500);
    expect(stageMs(OPEN_TIMES.repeat)).toBeLessThanOrEqual(REPEAT_STAGE_MAX_MS);
    expect(stageMs(OPEN_TIMES.repeat)).toBeLessThan(stageMs(OPEN_TIMES.short));
    expect(stageMs(OPEN_TIMES.short)).toBeLessThan(stageMs(OPEN_TIMES.full));
    const r = run('short', 8000);
    expect(r.gone ?? Infinity).toBeLessThanOrEqual(SHORT_STAGE_MAX_MS + STEP);
  });

  it('gives the first world the full warning, later worlds the short one, a world seen again the shortest', () => {
    expect(openKind(0, false)).toBe('full');
    expect(openKind(1, false)).toBe('short');
    expect(openKind(24, false)).toBe('short');
    expect(openKind(0, true)).toBe('repeat');
    expect(openKind(7, true)).toBe('repeat');
    resetOpenSeen();
    expect(openSeen('garden')).toBe(false);
    markOpenSeen('garden');
    expect(openSeen('garden')).toBe(true);
    expect(openSeen('kitchen')).toBe(false);
    resetOpenSeen();
    expect(openSeen('garden')).toBe(false);
  });

  it('throws no wave before the fling, the first just before he turns to go, while he is still on the stage', () => {
    for (const kind of KINDS) {
      const s = newOpen(kind);
      const b = beatStarts(s.times);
      const from = wavesFromMs(s.times);
      expect(from).toBeGreaterThanOrEqual(b.fling);
      expect(from).toBe(Math.max(b.fling, b.retreat - WAVES_LEAD_MS));
      expect(holdsWaves(s)).toBe(true);
      s.ms = from - 1;
      expect(holdsWaves(s)).toBe(true);
      s.ms = from;
      expect(holdsWaves(s)).toBe(false);
      s.ms = b.retreat;
      expect(holdsWaves(s)).toBe(false);
      expect(onStage(s)).toBe(true);
      s.ms = b.linger;
      expect(onStage(s)).toBe(false);
    }
  });

  it('a frozen frame moves nothing', () => {
    const s = newOpen('full');
    stepOpen(s, 300, false, false);
    const ev = stepOpen(s, 500, true, true);
    expect(s.ms).toBe(300);
    expect(s.hurried).toBe(false);
    expect(ev).toEqual({
      landed: false,
      flung: false,
      retreating: false,
      gone: false,
      done: false,
    });
  });
});

describe('cold open: a tap or a shot hurries him, it never stops him or beats him', () => {
  it('skips the sneer and the threat, but his drop still finishes first', () => {
    for (const kind of KINDS) {
      const t = OPEN_TIMES[kind];
      const plain = run(kind, 8000);
      const early = run(kind, 8000, 32);
      expect(early.landed ?? 0).toBeGreaterThanOrEqual(t.arriveMs);
      expect(early.flung ?? Infinity).toBeLessThanOrEqual(t.arriveMs + STEP * 2);
      expect(early.gone ?? Infinity).toBeLessThan(plain.gone ?? 0);
      expect(early.beats).toEqual(['arrive', 'fling', 'retreat', 'linger', 'done']);
    }
  });

  it('a tap in the middle of the menace goes straight to the fling', () => {
    const t = OPEN_TIMES.full;
    const at = t.arriveMs + 300;
    const r = run('full', 8000, at);
    expect(r.flung ?? Infinity).toBeLessThanOrEqual(at + STEP * 2);
    expect(r.gone ?? Infinity).toBeLessThanOrEqual(at + t.flingMs + t.retreatMs + STEP * 3);
  });

  it('a tap from the fling on changes nothing: the cage is always flung and he always backs away', () => {
    for (const kind of KINDS) {
      const b = beatStarts(OPEN_TIMES[kind]);
      const plain = run(kind, 8000);
      for (const at of [b.fling + 20, b.retreat + 20, b.linger + 20]) {
        const r = run(kind, 8000, at);
        expect(r.gone).toBe(plain.gone);
        expect(r.done).toBe(plain.done);
        expect(r.s.hurried).toBe(false);
      }
    }
  });

  it('the clock never runs backwards, whatever is pressed', () => {
    const s = newOpen('short');
    let last = 0;
    for (let t = 0; t < 6000; t += STEP) {
      stepOpen(s, STEP, t % 96 === 0, false);
      expect(s.ms).toBeGreaterThanOrEqual(last);
      last = s.ms;
    }
    expect(beatOf(s)).toBe('done');
  });
});

describe('cold open: a splash only makes him flinch and glare', () => {
  it('leaves the warning exactly as long as it was', () => {
    for (const kind of KINDS) {
      const b = beatStarts(OPEN_TIMES[kind]);
      const plain = run(kind, 8000);
      const hits = [b.menace + 40, b.menace + 200, b.fling + 60, b.retreat + 100, b.retreat + 300];
      const soaked = run(kind, 8000, null, hits);
      expect(soaked.s.hits).toBe(hits.length);
      expect(soaked.flung).toBe(plain.flung);
      expect(soaked.retreating).toBe(plain.retreating);
      expect(soaked.gone).toBe(plain.gone);
      expect(soaked.done).toBe(plain.done);
      expect(soaked.beats).toEqual(ORDER);
    }
  });

  it('shows him soaked for a moment, then glaring, then as he was', () => {
    const s = newOpen('full');
    stepOpen(s, OPEN_TIMES.full.arriveMs + 100, false, false);
    expect(villainPose(s).look).toBe('idle');
    expect(hitOpen(s)).toBe(true);
    expect(villainPose(s).look).toBe('hurt');
    stepOpen(s, FLINCH_MS, false, false);
    expect(villainPose(s).look).toBe('menace');
    stepOpen(s, GLARE_MS + STEP, false, false);
    expect(s.flinchMs).toBe(0);
    expect(s.glareMs).toBe(0);
    expect(beatOf(s)).toBe('menace');
  });

  it('cannot be splashed once he has gone', () => {
    const s = newOpen('repeat');
    s.ms = beatStarts(s.times).linger + 1;
    expect(hitOpen(s)).toBe(false);
    expect(s.hits).toBe(0);
  });

  it('never spins him, tips him over, shrinks him away or fades him while he is on the stage', () => {
    for (const kind of KINDS) {
      const b = beatStarts(OPEN_TIMES[kind]);
      const s = newOpen(kind);
      for (let t = 0; t < b.linger; t += STEP) {
        if (t % 160 === 0 && t > 0) hitOpen(s);
        stepOpen(s, STEP, false, false);
        if (!onStage(s)) break;
        const p = villainPose(s);
        expect(Math.abs(p.rot)).toBeLessThan(0.45);
        expect(p.scale).toBeGreaterThanOrEqual(POSE.exitScale * (1 - POSE.flinchSquash) - 1e-9);
        expect(p.scale).toBeLessThan(1.35);
        expect(p.alpha).toBe(1);
      }
    }
  });
});

describe('cold open: how he comes and goes', () => {
  it('drops in from the top, holds in the middle, and leaves past the side by himself, upright', () => {
    const s = newOpen('full');
    const b = beatStarts(s.times);
    const first = villainPose(s);
    expect(first.y).toBeLessThan(0.1);
    s.ms = b.menace + 10;
    const held = villainPose(s);
    expect(held.x).toBeCloseTo(POSE.hold.x, 5);
    expect(held.y).toBeCloseTo(POSE.hold.y, 5);
    s.ms = b.linger - 1;
    const last = villainPose(s);
    expect(last.x).toBeGreaterThan(1.2);
    expect(last.y).toBeLessThan(POSE.hold.y);
    expect(Math.abs(last.rot)).toBeLessThan(0.2);
    s.ms = b.linger + 1;
    expect(villainPose(s).alpha).toBe(0);
  });

  it('sneers first, then threatens, and looks back with a threat on his way out', () => {
    const s = newOpen('full');
    const b = beatStarts(s.times);
    s.ms = b.menace + s.times.menaceMs * (POSE.sneerShare / 2);
    expect(villainPose(s).look).toBe('idle');
    s.ms = b.menace + s.times.menaceMs * ((1 + POSE.sneerShare) / 2);
    expect(villainPose(s).look).toBe('menace');
    const mid = (POSE.lookBackFrom + POSE.lookBackTo) / 2;
    s.ms = b.retreat + s.times.retreatMs * mid;
    const back = villainPose(s);
    expect(back.look).toBe('menace');
    expect(back.x).toBeCloseTo(POSE.peek.x, 5);
    expect(back.scale).toBeGreaterThan(POSE.peekScale);
    s.ms = b.retreat + s.times.retreatMs * (POSE.lookBackFrom / 2);
    expect(villainPose(s).look).toBe('idle');
  });

  it('moves without a jump from beat to beat', () => {
    for (const kind of KINDS) {
      const s = newOpen(kind);
      const end = beatStarts(s.times).linger;
      let prev = villainPose(s);
      for (let t = STEP; t < end; t += STEP) {
        s.ms = t;
        const p = villainPose(s);
        // The slip out past the edge is the fastest he moves (about an eighth of the view a frame at most).
        expect(Math.abs(p.x - prev.x)).toBeLessThan(0.14);
        expect(Math.abs(p.y - prev.y)).toBeLessThan(0.06);
        expect(Math.abs(p.scale - prev.scale)).toBeLessThan(0.08);
        prev = p;
      }
    }
  });

  it('leaves his dark shape at the edge: up quickly, held, then sinking away to nothing', () => {
    const s = newOpen('full');
    const b = beatStarts(s.times);
    s.ms = b.linger - 1;
    expect(shadowAlpha(s)).toBe(0);
    expect(shadowOut(s)).toBe(0);
    s.ms = b.linger + s.times.lingerMs * ((POSE.shadowUpBy + POSE.shadowHoldTo) / 2);
    expect(shadowAlpha(s)).toBeCloseTo(POSE.shadowAlpha, 9);
    expect(shadowOut(s)).toBe(0);
    let last: number = POSE.shadowAlpha;
    for (let k = POSE.shadowHoldTo; k < 1; k += 0.05) {
      s.ms = b.linger + s.times.lingerMs * k;
      const a = shadowAlpha(s);
      expect(a).toBeLessThanOrEqual(last + 1e-9);
      expect(a).toBeGreaterThanOrEqual(0);
      expect(shadowOut(s)).toBeGreaterThanOrEqual(0);
      expect(shadowOut(s)).toBeLessThanOrEqual(1);
      last = a;
    }
    s.ms = b.done;
    expect(shadowAlpha(s)).toBe(0);
  });

  it('darkens the sky while he is on the stage and clears it as he goes', () => {
    const s = newOpen('full');
    const b = beatStarts(s.times);
    expect(sunsetAlpha(s)).toBe(SUNSET.alpha);
    s.ms = b.retreat;
    expect(sunsetAlpha(s)).toBe(SUNSET.alpha);
    s.ms = b.retreat + SUNSET.clearMs / 2;
    expect(sunsetAlpha(s)).toBeCloseTo(SUNSET.alpha / 2, 5);
    s.ms = b.retreat + SUNSET.clearMs;
    expect(sunsetAlpha(s)).toBe(0);
  });

  it('shows his name plate from the landing until the fling has ended, and not before or after', () => {
    for (const kind of KINDS) {
      const s = newOpen(kind);
      const b = beatStarts(s.times);
      expect(plateK(s)).toBe(0);
      s.ms = b.menace - 1;
      expect(plateK(s)).toBe(0);
      s.ms = (b.menace + b.retreat) / 2;
      expect(plateK(s)).toBe(1);
      s.ms = b.retreat;
      expect(plateK(s)).toBe(0);
      s.ms = b.linger;
      expect(plateK(s)).toBe(0);
    }
  });
});

describe('cold open: the cage', () => {
  it('waits under his arm until the fling, flies for the fling, then is simply in its corner', () => {
    for (const kind of KINDS) {
      const s = newOpen(kind);
      const b = beatStarts(s.times);
      expect(arcClockMs(s)).toBe(0);
      expect(cageFlightK(s)).toBe(0);
      s.ms = b.fling - 1;
      expect(arcClockMs(s)).toBe(0);
      expect(cageFlightK(s)).toBe(0);
      s.ms = b.fling + s.times.flingMs / 2;
      expect(cageFlightK(s)).toBeCloseTo(0.5, 5);
      expect(arcClockMs(s)).toBeLessThan(ARC.dropAtMs);
      s.ms = b.retreat;
      expect(cageFlightK(s)).toBe(1);
      expect(arcClockMs(s)).toBe(ARC.dropAtMs + ARC.dropMs);
      s.ms = b.retreat + 700;
      expect(arcClockMs(s)).toBe(ARC.dropAtMs + ARC.dropMs + 700);
    }
  });

  it('its story clock never runs backwards', () => {
    const s = newOpen('short');
    let last = 0;
    for (let t = 0; t < 5000; t += STEP) {
      stepOpen(s, STEP, t === 160, false);
      const now = arcClockMs(s);
      expect(now).toBeGreaterThanOrEqual(last);
      last = now;
    }
  });

  it('slams into the corner when the fling ends, then glints, and the music and colour drain', () => {
    for (const kind of KINDS) {
      const rows = afterFlingRows(OPEN_TIMES[kind]);
      const at = (action: string): number => rows.find((r) => r.action === action)?.t ?? -1;
      expect(at('slam')).toBe(OPEN_TIMES[kind].flingMs);
      expect(at('glint')).toBeGreaterThan(at('slam'));
      expect(at('suck')).toBeGreaterThan(at('glint'));
      expect(at('drain')).toBeGreaterThan(at('suck'));
      for (let i = 1; i < rows.length; i++) {
        expect(rows[i]?.t ?? 0).toBeGreaterThanOrEqual(rows[i - 1]?.t ?? 0);
      }
    }
  });
});

describe('cold open: the loan (only when no launcher is won)', () => {
  it('counts down from its length to nothing', () => {
    expect(lendLeftMs(null, 500, 8000)).toBe(0);
    expect(lendLeftMs(1000, 1000, 8000)).toBe(8000);
    expect(lendLeftMs(1000, 5000, 8000)).toBe(4000);
    expect(lendLeftMs(1000, 12000, 8000)).toBe(0);
  });
});
