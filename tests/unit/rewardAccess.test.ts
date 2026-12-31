import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('phaser', () => ({ default: { Scale: {} } }));

import { audioBus } from '../../src/audio/AudioBus';
import * as poki from '../../src/poki';
import * as ads from '../../src/systems/AdManager';
import { LeaveWatch, currentPhase, setCurrentPhase } from '../../src/systems/phaseWatch';
import { stageShown } from '../../src/r3d/diorama/dioramaFlag';
import { WheelGate, WHEEL_UP_MS } from '../../src/r3d/diorama/WheelGate';
import { beginPlay } from '../../src/scenes/carnival/carnivalPlay';
import { BUZZ } from '../../src/scenes/carnival/feel/feel.data';
import { FlashGuard } from '../../src/scenes/carnival/reward/access/flashGuard';
import { WorldFps, reducedMotion } from '../../src/scenes/carnival/reward/access/reduceRules';
import { setReward } from '../../src/scenes/carnival/reward/rewardSwitch';
import { rewardSound } from '../../src/scenes/carnival/reward/sound/rewardSound';
import { killingBlow, winHeld, worldOpens } from '../../src/scenes/carnival/reward/winPlay';

afterEach(() => {
  setReward(null);
  worldOpens();
  stageShown.covered = false;
  poki.gameplayStop();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.resetModules();
});

describe('the flash guard', () => {
  it('gives one flash a sequence, then refuses until the next', () => {
    const g = new FlashGuard();
    expect(g.flash(0, false)).toMatchObject({ alpha: 0.6, ms: 120 });
    expect(g.flash(5000, false)).toBeNull();
    g.reset();
    expect(g.flash(0, false)).not.toBeNull();
  });

  it('is a warm tint with reduced motion, and counts with the other brightness changes', () => {
    const g = new FlashGuard();
    expect(g.flash(0, true)).toMatchObject({ ms: 200 });
    expect(g.brighten(200)).toBe(true);
    expect(g.brighten(400)).toBe(false);
    expect(g.brighten(1001)).toBe(true);
  });
});

describe('the player’s mode', () => {
  it('averages the world’s frames, not a hidden tab’s, and says nothing too early', () => {
    const f = new WorldFps();
    for (let i = 0; i < 20; i++) f.frame(100);
    expect(f.average).toBe(0);
    f.frame(60_000);
    for (let i = 0; i < 20; i++) f.frame(100);
    expect(f.average).toBeCloseTo(10);
    f.reset();
    expect(f.average).toBe(0);
  });

  it('reads the system’s wish', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    expect(reducedMotion()).toBe(true);
    vi.stubGlobal('matchMedia', undefined);
    expect(reducedMotion()).toBe(false);
  });
});

describe('one stop and one start', () => {
  const sdk = (): string[] => {
    const heard: string[] = [];
    vi.stubGlobal('PokiSDK', {
      gameplayStart: () => heard.push('start'),
      gameplayStop: () => heard.push('stop'),
    });
    return heard;
  };
  const world = () => ({ live: true, mode: 'play', ownShots: 0, round: 0 });

  it('stops at the killing blow and starts on the first throw of the next world', () => {
    setReward(true);
    const heard = sdk();
    const s = world();
    beginPlay(s);
    killingBlow(s);
    beginPlay(s); // a throw during the Big Win
    poki.gameplayStop(); // the round's own ending
    beginPlay(s);
    expect(heard).toEqual(['start', 'stop']);
    expect(s.ownShots).toBe(1);
    worldOpens();
    expect(heard).toEqual(['start', 'stop']); // never by itself
    stageShown.covered = true; // the curtain is still shut over it
    beginPlay(s);
    expect(heard).toEqual(['start', 'stop']);
    stageShown.covered = false;
    beginPlay(s);
    beginPlay(s);
    expect(heard).toEqual(['start', 'stop', 'start']);
  });

  it('lets go at the next round where there is no next world, and does nothing when switched off', () => {
    setReward(true);
    const s = world();
    killingBlow(s);
    expect(winHeld()).toBe(true);
    s.round++;
    expect(winHeld()).toBe(false);
    setReward(false);
    const heard = sdk();
    beginPlay(s);
    killingBlow(s);
    expect(winHeld()).toBe(false);
    expect(heard).toEqual(['start']);
  });
});

describe('where a player left', () => {
  it('is between worlds from the killing blow to the next world’s first wave', () => {
    const w = new LeaveWatch();
    expect(w.frame('boss', false)).toBe('boss');
    for (const p of ['boss', 'win'] as const) expect(w.frame(p, true)).toBe('between');
    for (const p of ['win', 'open', 'between'] as const) expect(w.frame(p, false)).toBe('between');
    expect(w.frame('wave', false)).toBe('wave');
    expect(w.frame('open', false)).toBe('open');
  });

  it('is set in the very frame of the blow', () => {
    setReward(true);
    setCurrentPhase('boss');
    killingBlow({ round: 0 });
    expect(currentPhase()).toBe('between');
  });
});

describe('sound', () => {
  const all = (): void => {
    rewardSound.landing(1);
    rewardSound.idle?.();
    rewardSound.tickPlan([0, 100, 300]);
    rewardSound.pull(0.5);
    rewardSound.release(1);
    rewardSound.hush(250);
    rewardSound.land('kitchen', true);
    rewardSound.claim();
  };

  it('makes no sound before sound starts, when muted, while the browser holds it, or during an ad', () => {
    expect(all).not.toThrow(); // no audio context at all
    const make = vi.fn();
    const ctx = { state: 'running', currentTime: 0, createGain: make, createOscillator: make };
    vi.spyOn(audioBus, 'context', 'get').mockReturnValue(ctx as unknown as AudioContext);
    vi.spyOn(audioBus, 'bus').mockReturnValue({} as GainNode);
    const ready = vi.spyOn(audioBus, 'ready', 'get').mockReturnValue(false);
    all();
    ready.mockReturnValue(true);
    ctx.state = 'suspended';
    all();
    ctx.state = 'running';
    vi.spyOn(ads, 'adIsRunning').mockReturnValue(true);
    all();
    expect(make).not.toHaveBeenCalled();
  });
});

describe('the buzz', () => {
  const load = async (reduced: boolean) => {
    const vibrate = vi.fn();
    vi.stubGlobal('navigator', { vibrate });
    vi.stubGlobal('matchMedia', () => ({ matches: reduced }));
    vi.resetModules();
    return { vibrate, buzz: await import('../../src/scenes/carnival/feel/buzz') };
  };

  it('is the plan’s, with pegs never closer than 70 ms', async () => {
    const { vibrate, buzz } = await load(false);
    let now = 1000;
    vi.spyOn(performance, 'now').mockImplementation(() => now);
    buzz.buzzRelease();
    buzz.buzzPeg();
    now += 69;
    buzz.buzzPeg();
    now += 1;
    buzz.buzzPeg();
    buzz.buzzLand();
    buzz.buzzClaim();
    expect(vibrate.mock.calls.map((c) => c[0] as unknown)).toEqual([25, 8, 8, [30, 40, 80], 20]);
    expect(BUZZ.wheelPegGapMs).toBe(70);
  });

  it('is nothing with reduced motion', async () => {
    const { vibrate, buzz } = await load(true);
    buzz.buzzRelease();
    buzz.buzzLand();
    expect(vibrate).not.toHaveBeenCalled();
  });
});

describe('the 3D stage under the wheel', () => {
  it('draws on until the wheel is up, then not at all until it goes', () => {
    let covers = false;
    let now = 0;
    const g = new WheelGate(
      () => covers,
      () => now,
    );
    const layer = { drawn: true, plated: true, show: vi.fn() };
    const painting = { setAlpha: vi.fn() };
    expect(g.hides(layer, painting)).toBe(false);
    covers = true;
    expect(g.hides(layer, painting)).toBe(false);
    now = WHEEL_UP_MS;
    expect(g.hides(layer, painting)).toBe(true);
    expect(layer.show).toHaveBeenCalledWith(false);
    expect(painting.setAlpha).toHaveBeenCalledWith(1);
    covers = false;
    expect(g.hides(layer, painting)).toBe(false);
  });
});
