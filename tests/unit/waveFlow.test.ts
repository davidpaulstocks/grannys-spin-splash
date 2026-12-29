import { featureFor } from '../../src/scenes/carnival/setpiece/setPieceRules';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { forceCalm } from '../../src/scenes/carnival/calm/calmRules';
import { lastSlot, paceFor } from '../../src/scenes/carnival/waves/placePace';

import { WAVES_PER_ROUND } from '../../src/scenes/carnival/carnival.data';
import { WaveDirector, type DirectorView } from '../../src/scenes/carnival/waveDirector';
import type { DirectorEvent } from '../../src/scenes/carnival/waveDirector';
import { WaveFlow } from '../../src/scenes/carnival/waves/WaveFlow';
import { themeFor } from '../../src/scenes/carnival/waves/waveRules';
import { paceQuota } from '../../src/scenes/carnival/waves/paceSetup';
import { BOSS_APPROACH, WAVE_BEATS } from '../../src/scenes/carnival/waves/waveThemes.data';
import { BOSS_EARNED_ON, EARNED } from '../../src/scenes/carnival/earned/earned.data';

// These pin the older flow's plain rules (no tempo lock, no cuts); the Carnival is the default now, so name the older one.
window.history.replaceState({}, '', '/?verb=concert');

function seeded(seed: number): () => number {
  let a = seed;
  return () => {
    a = (Math.imul(a, 1664525) + 1013904223) >>> 0;
    return a / 4294967296;
  };
}

interface WaveLog {
  inRound: number;
  events: DirectorEvent[];
  spawns: number;
  reason?: 'quota' | 'time';
  /** Longest stretch with an empty wall while the wave was running, ms. */
  emptyRunMs: number;
  /** Ms from the clear to the next wave's first throw (or the boss). */
  breakMs: number;
}

/** Plays a whole lap with a player who splashes each thing `lifeMs` after it is thrown. */
function playLap(place: string, round: number, lifeMs: number, seed = 3): WaveLog[] {
  const d = new WaveDirector(seeded(seed), place);
  for (let i = 0; i < round * WAVES_PER_ROUND; i++) d.nextRound();
  const logs: WaveLog[] = [];
  const dying: number[] = [];
  const dt = 20;
  let log: WaveLog | null = null;
  let cleared: WaveLog | null = null;
  let empty = 0;
  let sinceClear = -1;
  for (let ms = 0; ms < 240_000; ms += dt) {
    for (let i = dying.length - 1; i >= 0; i--) {
      dying[i] = (dying[i] ?? 0) - dt;
      if ((dying[i] ?? 0) <= 0) dying.splice(i, 1);
    }
    const view: DirectorView = {
      alive: dying.length,
      instrumentsAlive: 3,
      instrumentsFree: 3,
      bossAlive: false,
      gold: 500,
    };
    const out = d.update(dt, view);
    const filler = out.spawns.filter((id) => !id.startsWith('singer_'));
    dying.push(...filler.map(() => lifeMs));
    if (out.events?.includes('intro')) {
      log = { inRound: d.stage.inRound, events: [], spawns: 0, emptyRunMs: 0, breakMs: 0 };
      logs.push(log);
      empty = 0;
    }
    if (log) {
      log.events.push(...(out.events ?? []));
      log.spawns += filler.length;
      if (out.clearReason) log.reason = out.clearReason;
      if (d.stage.phase === 'run' && d.phase === 'waves') {
        empty = dying.length === 0 ? empty + dt : 0;
        log.emptyRunMs = Math.max(log.emptyRunMs, empty);
      }
      if (out.events?.includes('clear')) {
        sinceClear = 0;
        cleared = log;
      } else if (sinceClear >= 0) sinceClear += dt;
      if (cleared && sinceClear >= 0 && (filler.length > 0 || out.startBoss)) {
        cleared.breakMs = sinceClear;
        sinceClear = -1;
      }
    }
    if (out.startBoss) break;
  }
  return logs;
}

// The engine's rules at the old pace; the calm Garden has its own tests (`calmGarden.test.ts`).
beforeAll(() => forceCalm(false));
afterAll(() => forceCalm(null));

describe('a wave has a beginning, a middle and an end', () => {
  it('goes intro, run, clear, breather, tease in order, and the last wave skips the tease', () => {
    for (const place of ['garden', 'jungle', 'haunted']) {
      const laps = playLap(place, 0, 900);
      // The first worlds play fewer of the five slots (`placePace`); later worlds all five.
      const slots = paceFor(place).slots;
      expect(laps).toHaveLength(slots.length);
      laps.forEach((w, i) => {
        const last = i === slots.length - 1;
        expect(w.inRound).toBe(slots[i]);
        // The last wave has no tease: the calm before the boss follows its breather.
        expect(w.events).toEqual(
          last
            ? ['intro', 'run', 'clear', 'breather', 'calm', 'boss']
            : ['intro', 'run', 'clear', 'breather', 'tease'],
        );
      });
    }
  });

  it('ends by clearing its count, never by the clock, when the player keeps up', () => {
    for (const w of playLap('garden', 0, 1100)) expect(w.reason).toBe('quota');
  });

  it('throws exactly its quota (and the sub-boss in wave 3)', () => {
    const laps = playLap('garden', 0, 900);
    laps.forEach((w) => {
      const q = paceQuota('garden', w.inRound, 0, themeFor('garden', w.inRound, 0));
      expect(w.spawns).toBe(q + (featureFor('garden', w.inRound, 0)?.ids.length ?? 0));
    });
  });

  it('is cut off by the clock when things are left on the wall for good', () => {
    const d = new WaveDirector(seeded(2), 'garden');
    const view: DirectorView = {
      alive: 4,
      instrumentsAlive: 3,
      instrumentsFree: 3,
      bossAlive: false,
      gold: 500,
    };
    let reason: string | undefined;
    for (let ms = 0; ms < 27000 && !reason; ms += 50) reason = d.update(50, view).clearReason;
    expect(reason).toBe('time');
  });
});

describe('the pace sets the clock of a wave and the breather of the last', () => {
  const setup = {
    quota: 5,
    gapMs: 400,
    shape: 'trickle' as const,
    introHoldMs: 0,
    openBurst: 0,
  };
  it('a short clock ends the run at its own time', () => {
    const f = new WaveFlow({ ...setup, lastWave: false, timeoutMs: 8000 });
    let ms = 0;
    let reason: string | undefined;
    while (!reason && ms < 30_000) {
      reason = f.step(50, 3, 0, 1).reason;
      ms += 50;
    }
    expect(reason).toBe('time');
    expect(ms).toBeGreaterThanOrEqual(8000);
    expect(ms).toBeLessThanOrEqual(8050);
  });
  it('the last wave has no breather: it is done as soon as the clear has played', () => {
    for (const lastWave of [true, false]) {
      const f = new WaveFlow({ ...setup, lastWave });
      let ms = 0;
      let cleared = -1;
      let done = -1;
      while (done < 0 && ms < 60_000) {
        const st = f.step(20, 0, 9, 1);
        if (st.events.includes('clear')) cleared = ms;
        if (st.done) done = ms;
        ms += 20;
      }
      const gap = done - cleared;
      if (lastWave) expect(gap).toBeLessThanOrEqual(WAVE_BEATS.clearMs + 60);
      else expect(gap).toBeGreaterThanOrEqual(WAVE_BEATS.clearMs + WAVE_BEATS.breatherMs);
    }
  });
});

describe('there is never a dead wall', () => {
  it('no empty wall for more than 1.5 s while a wave runs, even if the player splashes everything at once', () => {
    for (const place of ['garden', 'kitchen', 'beach', 'castle'])
      for (const life of [300, 900, 2500])
        for (const w of playLap(place, 0, life)) expect(w.emptyRunMs).toBeLessThanOrEqual(1500);
  });
  it('later laps too', () => {
    for (const w of playLap('jungle', 2, 600)) expect(w.emptyRunMs).toBeLessThanOrEqual(1500);
  });
  it('the quiet between two waves is a short breather, not a hole', () => {
    for (const w of playLap('garden', 0, 900)) {
      expect(w.breakMs).toBeGreaterThan(WAVE_BEATS.clearMs);
      expect(w.breakMs).toBeLessThanOrEqual(
        WAVE_BEATS.clearMs +
          WAVE_BEATS.breatherMs +
          WAVE_BEATS.teaseMs +
          WAVE_BEATS.introHoldMs +
          200,
      );
    }
  });
  it('spawning waits through the intro beat of waves 2 to 5 but not through the first wave', () => {
    const d = new WaveDirector(seeded(5), 'garden');
    expect(
      d.update(16, {
        alive: 0,
        instrumentsAlive: 3,
        instrumentsFree: 3,
        bossAlive: false,
        gold: 500,
      }).spawns.length,
    ).toBeGreaterThanOrEqual(3);
  });
});

describe('the first wave is very gentle', () => {
  it('is slower, hits in one and is a flock or a bouncy bunch', () => {
    const d = new WaveDirector(seeded(1), 'garden');
    const spec = d.spec;
    expect(spec.speedScale).toBeLessThan(1);
    expect(spec.hpScale).toBe(1);
    expect(['stampede', 'bouncy']).toContain(d.stage.theme.id);
  });
});

describe('WaveFlow on its own', () => {
  it('a wave of no hold starts at once and announces its intro and run together', () => {
    const f = new WaveFlow({
      quota: 4,
      gapMs: 600,
      shape: 'trickle',
      introHoldMs: 0,
      lastWave: false,
      openBurst: 0,
    });
    expect(f.step(10, 0, 9, 1).events).toEqual(['intro', 'run']);
  });
  it('does not throw more than the wall has room for, and throws the rest when there is', () => {
    const f = new WaveFlow({
      quota: 6,
      gapMs: 300,
      shape: 'lineUp',
      introHoldMs: 0,
      lastWave: false,
      openBurst: 0,
    });
    let thrown = 0;
    for (let t = 0; t < 3000; t += 20) thrown += f.step(20, 2, 0, 1).due;
    expect(thrown).toBe(0);
    for (let t = 0; t < 200; t += 20) thrown += f.step(20, 2, 9, 1).due;
    expect(thrown).toBe(6);
  });
  it('pulls the next throw forward when the wall is empty', () => {
    const f = new WaveFlow({
      quota: 5,
      gapMs: 1400,
      shape: 'trickle',
      introHoldMs: 0,
      lastWave: false,
      openBurst: 0,
    });
    f.step(10, 0, 9, 1);
    let ms = 0;
    let due = 0;
    while (due === 0 && ms < 2000) {
      due += f.step(20, 0, 9, 1).due;
      ms += 20;
    }
    expect(ms).toBeLessThan(500);
  });
});

describe('the intro beat of a later wave holds spawning', () => {
  it('throws nothing for the intro hold, then starts', () => {
    const d = new WaveDirector(seeded(8), 'garden');
    const view: DirectorView = {
      alive: 0,
      instrumentsAlive: 3,
      instrumentsFree: 3,
      bossAlive: false,
      gold: 500,
    };
    let alive = 0;
    // Play wave 1 out.
    for (let ms = 0; ms < 60_000 && d.wave === 1; ms += 20) {
      const o = d.update(20, { ...view, alive });
      alive = Math.max(0, alive + o.spawns.length - (ms % 400 === 0 ? 1 : 0));
    }
    expect(d.wave).toBe(2);
    let first = -1;
    for (let ms = 0; ms < 2500 && first < 0; ms += 20) {
      if (d.update(20, { ...view, alive: 0 }).spawns.length > 0) first = ms;
    }
    expect(first).toBeGreaterThanOrEqual(WAVE_BEATS.introHoldMs - 40);
  });
});

describe('the boss comes as the culmination, straight over the last wave (no calm)', () => {
  /** Plays to the end of the last wave, then returns the director in its calm. */
  function toCalm(seed = 4): WaveDirector {
    const d = new WaveDirector(seeded(seed), 'garden');
    let alive = 0;
    for (let ms = 0; ms < 200_000 && d.phase === 'waves'; ms += 20) {
      const o = d.update(20, {
        alive,
        instrumentsAlive: 3,
        instrumentsFree: 3,
        bossAlive: false,
        gold: 500,
      });
      alive = Math.max(0, alive + o.spawns.length - (ms % 300 === 0 ? 1 : 0));
    }
    return d;
  }
  const view = (alive: number): DirectorView => ({
    alive,
    instrumentsAlive: 3,
    instrumentsFree: 3,
    bossAlive: false,
    gold: 500,
  });

  it('after the last wave the director passes through the calm for one step only', () => {
    const d = toCalm();
    expect(d.phase).toBe('calm');
    expect(d.approaching).toBe(true);
    // The earned boss (2026-12-26): the calm is a short beat on an empty wall (it was 0 ms).
    expect(BOSS_APPROACH.calmMs).toBe(BOSS_EARNED_ON ? EARNED.beatMs : 0);
    expect(BOSS_APPROACH.maxMs).toBeLessThanOrEqual(2500);
  });

  it('lands after the beat on an empty wall (or after the longest wait), once, and throws nothing meanwhile', () => {
    for (const alive of [0, 3]) {
      const d = toCalm();
      let starts = 0;
      let at = -1;
      for (let ms = 0; ms < 3000; ms += 20) {
        const o = d.update(20, view(alive));
        if (o.startBoss) {
          starts++;
          if (at < 0) at = ms;
          expect(o.spawns).toEqual([]);
        }
      }
      expect(starts).toBe(1);
      if (alive === 0) expect(at).toBeLessThanOrEqual(BOSS_APPROACH.calmMs);
      else expect(at).toBeLessThanOrEqual(BOSS_APPROACH.maxMs);
      expect(d.phase).toBe('boss');
    }
  });

  it('comes anyway after the longest wait, so a stuck thing cannot hold the round for ever', () => {
    const d = toCalm();
    let ms = 0;
    let boss = false;
    while (!boss && ms < 10_000) {
      boss = d.update(20, view(1)).startBoss;
      ms += 20;
    }
    expect(boss).toBe(true);
    expect(ms).toBeLessThanOrEqual(BOSS_APPROACH.maxMs + 40);
  });

  it('holds the side furniture back from the last clear until the boss is gone', () => {
    const d = new WaveDirector(seeded(6), 'garden');
    expect(d.approaching).toBe(false);
    const d2 = toCalm(6);
    expect(d2.approaching).toBe(true);
    d2.bossDone();
    expect(d2.approaching).toBe(false);
  });

  it('a retried boss goes through the calm again', () => {
    const d = toCalm();
    for (let ms = 0; ms < 1200; ms += 20) d.update(20, view(0));
    expect(d.phase).toBe('boss');
    d.bossDone();
    d.retryRound();
    expect(d.phase).toBe('waves');
    expect(d.wave).toBe(lastSlot('garden'));
  });
});
