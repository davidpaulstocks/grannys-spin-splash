/** The duel's juice and dressing (docs/BOSS_DUEL_ASSESSMENT_2026-12-31.md, D6 and D7): sounds measured offline, caps by device, one whole-screen flash a second, the once-ever lesson, 25 come-backs, the funnel's line. */
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('phaser', () => ({
  default: {
    Scale: {},
    BlendModes: { ADD: 1 },
    Scenes: { Events: {} },
    GameObjects: { Events: {} },
  },
}));

import { AMMO_BACK, AMMO_IDS } from '../../src/scenes/carnival/ammo/bossAmmo.data';
import { CAME_BACK_MS, cameBackAt } from '../../src/scenes/carnival/duel/cameBack';
import { DUEL_VOICE, LESSON, RETURN_FEEL } from '../../src/scenes/carnival/duel/duel.data';
import type { DuelEvent, Question } from '../../src/scenes/carnival/duel/duel.types';
import { DuelCount } from '../../src/scenes/carnival/duel/DuelCount';
import { returnFeel } from '../../src/scenes/carnival/duel/returnFeel';
import { squashAt } from '../../src/scenes/carnival/duel/returnRules';
import { bellRun, returnSamples } from '../../src/scenes/carnival/duel/returnSounds';
import { ReturnTeach, lessonDue } from '../../src/scenes/carnival/duel/ReturnTeach';
import { RETURN_SOUNDS, type ReturnLayer } from '../../src/scenes/carnival/duel/returnVoices.data';
import { mixLayers, peakOf } from '../../src/audio/hits/hitSynth';
import { saveManager } from '../../src/systems/SaveManager';
import * as poki from '../../src/poki';
import {
  SCREEN_FLASH_GAP_MS,
  resetScreenFlash,
  takeScreenFlash,
} from '../../src/systems/screenFlashGate';

const RATE = 24000;
const MASTER = 0.65;
const q = (kind: Question['kind'] = 'throw', id = 1): Question => ({
  kind,
  warnMs: 1400,
  index: 0,
  of: 1,
  id,
});
const mixed = (layers: readonly ReturnLayer[], rate = RATE): Float32Array =>
  mixLayers(
    layers.map((l) => ({ ...l, samples: returnSamples(l.voice, rate), gain: l.gain * MASTER })),
    rate,
    0.7,
  );
/** The share of a sound's energy between two frequencies (a plain transform, every 20 Hz). */
function share(d: Float32Array, from: number, to: number): number {
  let inside = 0;
  let all = 0;
  for (let hz = 20; hz < RATE / 2; hz += 20) {
    let re = 0;
    let im = 0;
    const w = (Math.PI * 2 * hz) / RATE;
    for (let i = 0; i < d.length; i++) {
      re += (d[i] ?? 0) * Math.cos(w * i);
      im += (d[i] ?? 0) * Math.sin(w * i);
    }
    const e = re * re + im * im;
    all += e;
    if (hz >= from && hz <= to) inside += e;
  }
  return inside / all;
}

describe('shut and open by ear', () => {
  it('the clang lives above 2 kHz and the thump inside 200 to 800 Hz', () => {
    for (const s of [RETURN_SOUNDS.clang, RETURN_SOUNDS.shatter])
      expect(share(mixed(s), DUEL_VOICE.clangFromHz, RATE / 2)).toBeGreaterThan(0.95);
    for (const s of [RETURN_SOUNDS.thumpWeak, RETURN_SOUNDS.thumpBody])
      expect(share(mixed(s), ...DUEL_VOICE.thumpHz)).toBeGreaterThan(0.8);
  });

  it('nothing comes near clipping by itself', () => {
    const all = [
      ...Object.values(RETURN_SOUNDS),
      [...RETURN_SOUNDS.perfect, ...bellRun('chime', [])],
      [...RETURN_SOUNDS.struck, ...bellRun('twinkle', [])],
    ];
    for (const rate of [44100, 48000])
      for (const s of all) expect(peakOf(mixed(s, rate))).toBeLessThan(0.75);
  });

  it("the chime climbs, in the band's own chord", () => {
    const run = bellRun('chime', [50, 53, 57]);
    expect(run).toHaveLength(4);
    run.slice(1).forEach((l, i) => expect(l.rate).toBeGreaterThan(run[i]?.rate ?? 9));
    for (const l of run) expect([2, 5, 9]).toContain(Math.round(84 + 12 * Math.log2(l.rate)) % 12);
  });
});

describe('what a slow page goes without', () => {
  it('holds and slows only where the feel is full', () => {
    expect(returnFeel(true, 'full', false)).toMatchObject({
      holdMs: RETURN_FEEL.perfectHoldMs,
      slowMs: RETURN_FEEL.perfectSlowMs,
    });
    expect(returnFeel(false, 'full', false)).toMatchObject({ holdMs: 80, slowMs: 0 });
    for (const [tier, slow] of [
      ['full', true],
      ['lite', false],
      ['min', false],
    ] as const)
      expect(returnFeel(true, tier, slow)).toMatchObject({ holdMs: 0, slowMs: 0 });
    expect(returnFeel(true, 'min', false).ringPx).toBeLessThan(
      returnFeel(true, 'full', false).ringPx / 2,
    );
  });

  it('lights the whole screen at most once in any second', () => {
    resetScreenFlash();
    const lit: number[] = [];
    for (let t = 0; t < 10000; t += 130) if (takeScreenFlash(t)) lit.push(t);
    lit.slice(1).forEach((t, i) => expect(t - (lit[i] ?? 0)).toBeGreaterThanOrEqual(1000));
    expect(SCREEN_FLASH_GAP_MS).toBe(1000);
    resetScreenFlash();
  });

  it('squashes the thing on the bomb and lets it go', () => {
    expect(squashAt(0)).toBe(1);
    expect(squashAt(60)).toBeLessThan(0.5);
    expect(squashAt(200)).toBe(0);
  });
});

describe('the one lesson', () => {
  const flight: DuelEvent = { type: 'flight', q: q(), ms: 1400 };
  const scene = { textures: { exists: () => false } } as never;
  beforeEach(() => vi.restoreAllMocks());

  it('is the Garden throw of a player who never had it', () => {
    expect(lessonDue('garden', flight, [])).toBe(true);
    expect(lessonDue('garden', flight, [LESSON.key])).toBe(false);
    expect(lessonDue('kitchen', flight, [])).toBe(false);
    expect(lessonDue('kitchen', flight, [], true)).toBe(true);
    expect(lessonDue('garden', { ...flight, q: q('lunge') }, [])).toBe(false);
  });

  it('comes once, is saved as it starts, and leaves the world at its own speed', () => {
    let save = { ...saveManager.load(), teachDone: [] as string[] };
    vi.spyOn(saveManager, 'load').mockImplementation(() => save);
    const kept = vi.spyOn(saveManager, 'save').mockImplementation((s) => {
      save = s as typeof save;
    });
    const state = { slowMs: 0, slowScale: 0 };
    const t = new ReturnTeach(scene, 'garden', state);
    t.tell(flight);
    expect(t.on).toBe(true);
    expect(save.teachDone).toEqual([LESSON.key]);
    state.slowMs = 90;
    state.slowScale = LESSON.slowScale;
    t.tell({ type: 'returned', q: q(), perfect: false, ms: 450 });
    expect([t.on, state.slowMs, state.slowScale]).toEqual([false, 0, 0]);
    t.tell(flight);
    const again = new ReturnTeach(scene, 'garden', state);
    again.tell(flight);
    expect([t.on, again.on]).toEqual([false, false]);
    expect(kept).toHaveBeenCalledTimes(1);
  });
});

describe('each thing comes back in its own way', () => {
  it('all 25 have one, and neighbours on the journey differ in how or in sound', () => {
    expect(Object.keys(AMMO_BACK)).toHaveLength(25);
    AMMO_IDS.slice(1).forEach((id, i) =>
      expect(AMMO_BACK[id]).not.toEqual(AMMO_BACK[AMMO_IDS[i] ?? id]),
    );
  });

  it('stays near his head and is gone before he shuts', () => {
    for (const how of Object.keys(CAME_BACK_MS) as (keyof typeof CAME_BACK_MS)[]) {
      expect(CAME_BACK_MS[how]).toBeLessThanOrEqual(1500);
      expect(cameBackAt(how, CAME_BACK_MS[how], 1)).toBeNull();
      for (let ms = 0; ms < CAME_BACK_MS[how]; ms += 16) {
        const p = cameBackAt(how, ms, -1);
        expect(Math.hypot(p?.dx ?? 9, p?.dy ?? 9)).toBeLessThan(2.6);
        expect(p?.alpha).toBeGreaterThanOrEqual(0);
        expect(Math.min(p?.sx ?? 0, p?.sy ?? 0)).toBeGreaterThan(0);
      }
    }
  });
});

describe('the count of a try', () => {
  it('is one console line a try with its number, and no Poki event', () => {
    const sent = vi.spyOn(poki, 'measure');
    const said: string[] = [];
    const info = vi.spyOn(console, 'info').mockImplementation((s: string) => void said.push(s));
    let kos = 0;
    let won = false;
    const c = new DuelCount(
      'garden',
      () => kos,
      () => won,
    );
    c.on({ type: 'windup', q: q(), ms: 800 });
    c.on({ type: 'landed', q: q(), stalled: false });
    kos = 1;
    c.on({ type: 'cancel' });
    c.on({ type: 'windup', q: q('throw', 2), ms: 800 });
    c.on({ type: 'returned', q: q('throw', 2), perfect: true, ms: 300 });
    c.on({ type: 'open', why: 'perfect', ms: 3500, round: 1 });
    won = true;
    c.on({ type: 'over' });
    c.on({ type: 'over' });
    info.mockRestore();
    expect(said).toEqual([
      '[pft] duel garden try 1 lost: asked 1, returned 0 (0 perfect), landed 1, windows 0',
      '[pft] duel garden try 2 won: asked 1, returned 1 (1 perfect), landed 0, windows 1',
    ]);
    expect(sent).not.toHaveBeenCalled();
  });
});
