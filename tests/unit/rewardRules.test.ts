import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  CLOCK_MAX_STEP_MS,
  FIRST_TIMES,
  LATER_TIMES,
  PRESS,
  TOTAL_CAP_MS,
  WAIT,
} from '../../src/scenes/carnival/reward/reward.data';
import { RewardClock } from '../../src/scenes/carnival/reward/rewardClock';
import {
  bannerAllowedInPlay,
  beatAt,
  beatWindows,
  brightnessAllowed,
  chargeOf,
  flashAllowed,
  hurriedWheelUpAt,
  liteFor,
  pressAct,
  spinLook,
  totalMs,
} from '../../src/scenes/carnival/reward/rewardRules';
import {
  bigWinPlayed,
  clearWin,
  currentWin,
  rewardSeam,
  startReveal,
  worldPrize,
  type BigWinHost,
  type RevealContext,
} from '../../src/scenes/carnival/reward/rewardSeam';
import {
  levelAllowed,
  padlocksOn,
  pickAllowed,
  rewardOn,
  rungsPerWorld,
  setReward,
  wheelForAll,
} from '../../src/scenes/carnival/reward/rewardSwitch';
import { withBigWin } from '../../src/scenes/carnival/reward/withBigWin';
import type { BossHost } from '../../src/scenes/carnival/bossHost.types';
import type { ScenePieces } from '../../src/scenes/carnival/sceneHosts';
import { featureOn } from '../../src/systems/featureSwitch';

afterEach(() => {
  setReward(null);
  clearWin();
  Object.assign(rewardSeam, { bigWin: null, worldPrize: null, reveal: null });
});

describe('the timeline', () => {
  it('adds up to the plan and stays under the caps', () => {
    expect(totalMs(false)).toBe(15930);
    expect(totalMs(true)).toBe(20380);
    expect(totalMs(false)).toBeLessThanOrEqual(TOTAL_CAP_MS.later);
    expect(totalMs(true)).toBeLessThanOrEqual(TOTAL_CAP_MS.first);
  });

  it('waits for both presses: about 5 s and 4 s, longer on a first win, and the caps grew by just that', () => {
    expect(WAIT).toEqual({
      buyMs: { later: 5000, first: 6500 },
      pullMs: { later: 4000, first: 5000 },
    });
    // Before: 650 and 620 ms, and 1,100 and 1,120 on a first win.
    expect(TOTAL_CAP_MS.later - 8400).toBe(5000 - 650 + (4000 - 620));
    expect(TOTAL_CAP_MS.first - 11500).toBe(6500 - 1100 + (5000 - 1120));
  });

  it('is as quick as it was for a player who presses', () => {
    // BUY pressed 1.2 s after it lights, the money in (460 and 720 ms), a pull let go 1 s after the wheel is up, the claim untouched.
    const play = (first: boolean, spendMs: number): number =>
      totalMs(first, {
        wheelUpMs: hurriedWheelUpAt(2960 + spendMs, first),
        readyMs: 1000,
      });
    expect(play(false, 460)).toBeLessThanOrEqual(9100);
    expect(play(true, 720)).toBeLessThanOrEqual(10700);
  });

  it('has beats that follow on with no gap, and the wheel arrives under the tail of the win', () => {
    for (const first of [false, true]) {
      const w = beatWindows(first);
      w.forEach((b, i) => expect(b.fromMs).toBe(i ? w[i - 1]?.toMs : 0));
    }
    for (const t of [LATER_TIMES, FIRST_TIMES]) expect(t.wheelFromMs).toBeLessThan(t.winMs);
  });

  it('names the beat of a time', () => {
    const later = [0, 7679, 7680, 11680, 13330, 13630, 14230, 15930].map(
      (t) => beatAt(t, false).beat,
    );
    expect(later).toEqual(['win', 'win', 'ready', 'spin', 'pop', 'fuse', 'flight', 'done']);
    expect(beatAt(9730, true)).toMatchObject({ beat: 'arrive', intoMs: 100 });
    expect(beatAt(9780, true).beat).toBe('ready');
  });

  it('follows what the player did', () => {
    const up = hurriedWheelUpAt(800, false);
    expect(up).toBe(1200);
    const a = { wheelUpMs: up, readyMs: 0, spinMs: 700, fuseMs: 0, flightMs: PRESS.flightMs };
    expect(totalMs(false, a)).toBe(2600);
    expect(beatAt(1200, false, a).beat).toBe('spin');
    expect(hurriedWheelUpAt(7600, false)).toBe(LATER_TIMES.wheelUpMs);
  });
});

describe('the press ladder', () => {
  it.each([
    ['win', PRESS.winGuardMs - 1, 'nothing'],
    ['win', PRESS.winGuardMs, 'hurryWin'],
    ['arrive', 50, 'nothing'],
    ['ready', 0, 'pull'],
    ['spin', 399, 'nothing'],
    ['spin', 400, 'landWheel'],
    ['pop', 200, 'nothing'],
    ['fuse', 0, 'claim'],
    ['flight', 0, 'hurryFlight'],
    ['done', 0, 'nothing'],
  ] as const)('%s at %i ms: %s', (beat, into, act) => expect(pressAct(beat, into)).toBe(act));
});

describe('the charge', () => {
  it('gives a tap the self-pull, and fills in 600 ms', () => {
    expect(chargeOf(60)).toBe(0.6);
    expect(chargeOf(300)).toBe(0.5);
    expect(chargeOf(5000)).toBe(1);
  });

  it('changes turns, length and sparks; the self-pull takes the timeline’s spin', () => {
    expect(spinLook(0, false)).toEqual({ turns: 3, spinMs: 1500, sparks: false });
    expect(spinLook(1, false)).toEqual({ turns: 5, spinMs: 2200, sparks: true });
    expect(spinLook(0.6, false).spinMs).toBe(LATER_TIMES.spinMs);
    expect(spinLook(0.6, true).spinMs).toBe(FIRST_TIMES.spinMs);
    expect(spinLook(1, false, true)).toMatchObject({ turns: 1.5, sparks: false });
  });
});

describe('slow phones, reduced motion and flashes', () => {
  it('chooses the lite wheel by light mode or frame rate', () => {
    expect(liteFor(60, false, false)).toMatchObject({ lite: false, flight: 'map', particles: 60 });
    expect(liteFor(19, false, false)).toMatchObject({ lite: true, flight: 'none', particles: 24 });
    expect(liteFor(60, true, false).lite).toBe(true);
    expect(liteFor(0, false, false).lite).toBe(false);
    const calm = { lite: false, confetti: false, flight: 'fade', jolts: false, buzz: false };
    expect(liteFor(60, false, true)).toMatchObject(calm);
  });

  it('allows one flash, and never three brightness changes in a second', () => {
    expect(flashAllowed(0)).toBe(true);
    expect(flashAllowed(1)).toBe(false);
    expect(brightnessAllowed([0], 500)).toBe(true);
    expect(brightnessAllowed([0, 400], 900)).toBe(false);
    expect(brightnessAllowed([0, 400], 1000)).toBe(true);
  });
});

describe('the banner in play', () => {
  it('allows only words about the fight and his name', () => {
    for (const w of ['COUNTER!', 'BLOCKED!', '']) {
      expect(bannerAllowedInPlay(w)).toBe(true);
    }
    expect(bannerAllowedInPlay('Baron Soot', 'BARON SOOT')).toBe(true);
    for (const w of ['FREE FERN!', 'WAVE CLEAR!', 'WAVE 2', 'WAVE OVER!', 'BOSS DOWN!', 'GONG!']) {
      expect(bannerAllowedInPlay(w, 'Baron Soot')).toBe(false);
    }
  });
});

describe('the wall clock', () => {
  it('follows real time whoever ticks it, caps a hitch, and only jumps forward', () => {
    let now = 1000;
    const c = new RewardClock(() => now);
    now += 80;
    c.tick();
    expect(c.tick()).toBe(80);
    now += 5000;
    expect(c.tick()).toBe(80 + CLOCK_MAX_STEP_MS);
    c.jumpTo(100);
    expect(c.ms).toBe(80 + CLOCK_MAX_STEP_MS);
    c.jumpTo(9000);
    expect(c.ms).toBe(9000);
  });
});

describe('the switch', () => {
  it('turns off with ?reward2=0 in test-link builds only', () => {
    expect(featureOn('reward2', true, '?reward2=0', true)).toBe(false);
    expect(featureOn('reward2', true, '?reward2=0', false)).toBe(true);
  });

  it('gives today’s answers when off', () => {
    setReward(false);
    expect([rewardOn(), padlocksOn(), pickAllowed(), levelAllowed()]).toEqual([
      false,
      true,
      true,
      true,
    ]);
    expect([wheelForAll(), rungsPerWorld()]).toEqual([false, 1]);
    setReward(true);
    expect([padlocksOn(), pickAllowed(), levelAllowed()]).toEqual([false, false, true]);
    expect([wheelForAll(), rungsPerWorld()]).toEqual([true, 3]);
  });
});

describe('the seam', () => {
  const setup = (): {
    host: BossHost;
    boss: Record<string, ReturnType<typeof vi.fn>>;
    end: ReturnType<typeof vi.fn>;
  } => {
    const end = vi.fn();
    const boss = { defeatImpact: vi.fn(), cheer: vi.fn(), finished: vi.fn() };
    const p = {
      placeId: 'garden',
      state: { round: 0 },
      boss: () => ({ target: { x: 10, y: 20, size: 200 } }),
      endRound: end,
    } as unknown as ScenePieces;
    return { host: withBigWin(p, boss as unknown as BossHost), boss, end };
  };
  const beat = (h: BossHost): void => {
    h.defeatImpact();
    h.cheer();
    h.finished(true);
  };

  it('leaves the ending as it was with no Big Win, with the switch off, or when it declines', () => {
    const played = vi.fn(() => true);
    for (const [hook, on] of [
      [null, true],
      [played, false],
      [() => false, true],
    ] as const) {
      setReward(on);
      rewardSeam.bigWin = hook;
      const { host, boss, end } = setup();
      beat(host);
      for (const fn of Object.values(boss)) expect(fn).toHaveBeenCalledTimes(1);
      expect(end).not.toHaveBeenCalled();
      expect(bigWinPlayed()).toBe(false);
    }
    expect(played).not.toHaveBeenCalled();
  });

  it('hands the killing blow to the Big Win, which alone ends the round, once', () => {
    setReward(true);
    let got: BigWinHost | null = null;
    let done = (): void => undefined;
    rewardSeam.bigWin = (h, d) => {
      got = h;
      done = d;
      return true;
    };
    const { host, boss, end } = setup();
    beat(host);
    expect(got).toMatchObject({ villain: { x: 10, y: 20, size: 200 }, win: { placeId: 'garden' } });
    expect(boss['defeatImpact']).toHaveBeenCalledTimes(1);
    expect(boss['cheer']).not.toHaveBeenCalled();
    expect(boss['finished']).not.toHaveBeenCalled();
    done();
    done();
    expect(end.mock.calls).toEqual([[true]]);
    expect(currentWin()?.first).toBe(true);
    setup(); // the next villain
    expect(bigWinPlayed()).toBe(false);
  });

  it('reveals and names the prize only when on and built', () => {
    const ctx = {} as RevealContext;
    setReward(true);
    expect(startReveal(ctx, vi.fn())).toBe(false);
    expect(worldPrize()).toBeNull();
    rewardSeam.reveal = () => true;
    rewardSeam.worldPrize = () => 'squirter';
    expect(startReveal(ctx, vi.fn())).toBe(true);
    expect(worldPrize()).toBe('squirter');
    setReward(false);
    expect(startReveal(ctx, vi.fn())).toBe(false);
    expect(worldPrize()).toBeNull();
  });
});
