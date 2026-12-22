import { describe, expect, it } from 'vitest';

import {
  MAX_SPIKES,
  PerfWindow,
  SPIKE_MS,
  WINDOW_FRAMES,
  mildest,
  quantiles,
  scaledFrame,
  topCosts,
} from '../../src/dev/perfStats';
import { hiddenAudioAction, turnPlan } from '../../src/scenes/carnival/sceneGuardRules';
import { fontStrings } from '../../src/scenes/carnival/warm/warmFonts';
import { WarmQueue } from '../../src/scenes/carnival/warm/warmQueue';
import { SIZE_MEMORY, WordSizes, sizeKey } from '../../src/scenes/carnival/words/wordSize';
import { loaderHasPicture } from '../../src/utils/decodeAhead';
import { setTextOnce } from '../../src/utils/textOnce';

describe('perfStats: the arithmetic of __carnivalPerf()', () => {
  it('gives zeros for no frames and the right quantiles for some', () => {
    expect(quantiles([])).toEqual({ median: 0, p95: 0, max: 0, mean: 0 });
    const q = quantiles(Array.from({ length: 100 }, (_, i) => i + 1));
    expect(q.median).toBe(51);
    expect(q.p95).toBe(96);
    expect(q.max).toBe(100);
    expect(q.mean).toBe(50.5);
  });

  it('names the costliest systems of a frame, costliest first', () => {
    const frame = new Map([
      ['a', 1],
      ['b', 5],
      ['c', 0],
      ['d', 3],
    ]);
    expect(topCosts(frame, 2)).toEqual([
      { name: 'b', ms: 5 },
      { name: 'd', ms: 3 },
    ]);
  });

  it('scales a frame to a slower device and says whether it would drop below 30 a second', () => {
    expect(scaledFrame(2, 6)).toEqual({ ms: 12, hitch: false });
    expect(scaledFrame(6, 6)).toEqual({ ms: 36, hitch: true });
  });

  it('adds up each system over the window and keeps its worst frame', () => {
    const w = new PerfWindow();
    w.add('hud', 1);
    w.add('hud', 1);
    w.add('fx', 0.5);
    w.end(3, 1, 'play');
    w.add('hud', 4);
    w.end(5, 1, 'play');
    const hud = w.systems().find((s) => s.name === 'hud');
    expect(hud).toEqual({ name: 'hud', meanMs: 3, maxMs: 4, calls: 3 });
    expect(w.systems()[0]?.name).toBe('hud');
    expect(w.frames).toBe(2);
    expect(w.update().max).toBe(5);
  });

  it('records a frame as a spike only when update plus render pass the line, with what made it slow', () => {
    const w = new PerfWindow();
    w.add('bake', SPIKE_MS);
    w.end(SPIKE_MS, 0.5, 'boss');
    w.end(1, 1, 'play');
    expect(w.spikes).toHaveLength(1);
    expect(w.spikes[0]?.label).toBe('boss');
    expect(w.spikes[0]?.top[0]).toEqual({ name: 'bake', ms: SPIKE_MS });
  });

  it('keeps the worst spikes when there are too many, not the latest', () => {
    const w = new PerfWindow();
    w.end(500, 0, 'the big one');
    for (let i = 0; i < MAX_SPIKES + 20; i++) w.end(SPIKE_MS + 1 + (i % 3), 0, 'small');
    expect(w.spikes).toHaveLength(MAX_SPIKES);
    expect(w.spikes.some((s) => s.label === 'the big one')).toBe(true);
    expect(mildest(w.spikes)).toBeGreaterThanOrEqual(0);
  });

  it('forgets old frames beyond the window, and everything on reset', () => {
    const w = new PerfWindow();
    w.end(400, 0, 'old');
    for (let i = 0; i < WINDOW_FRAMES; i++) w.end(1, 0, 'new');
    expect(w.update().max).toBe(1);
    w.reset();
    expect(w.frames).toBe(0);
    expect(w.spikes).toHaveLength(0);
    expect(w.systems()).toHaveLength(0);
  });
});

describe('WarmQueue: first-use work spread over frames', () => {
  const jobs = (log: string[], names: string[]): { name: string; run: () => void }[] =>
    names.map((name) => ({ name, run: () => log.push(name) }));

  it('waits its frames, then runs at least one job a frame within the budget', () => {
    const log: string[] = [];
    let now = 0;
    // Each job "takes" 2 ms: the budget of 3 ms lets two run a frame.
    const q = new WarmQueue(
      jobs(log, ['a', 'b', 'c', 'd', 'e']).map((j) => ({
        name: j.name,
        run: () => {
          j.run();
          now += 2;
        },
      })),
      () => now,
      2,
      3,
    );
    expect(q.step()).toBe(0);
    expect(q.step()).toBe(0);
    expect(q.step()).toBe(2);
    expect(log).toEqual(['a', 'b']);
    expect(q.left).toBe(3);
    q.step();
    q.step();
    expect(q.done).toBe(true);
    expect(log).toEqual(['a', 'b', 'c', 'd', 'e']);
    expect(q.step()).toBe(0);
  });

  it('runs one slow job alone in its frame', () => {
    const log: string[] = [];
    let now = 0;
    const q = new WarmQueue(
      [
        { name: 'slow', run: () => ((now += 20), log.push('slow')) },
        { name: 'next', run: () => log.push('next') },
      ],
      () => now,
      0,
      3,
    );
    expect(q.step()).toBe(1);
    expect(log).toEqual(['slow']);
  });

  it('drops a job that throws and carries on', () => {
    const log: string[] = [];
    const q = new WarmQueue(
      [
        {
          name: 'bad',
          run: () => {
            throw new Error('no canvas');
          },
        },
        ...jobs(log, ['good']),
      ],
      () => 0,
      0,
    );
    q.flush();
    expect(q.failed).toEqual(['bad']);
    expect(log).toEqual(['good']);
    expect(q.done).toBe(true);
  });
});

describe('word sizes remembered by shape', () => {
  it('shares a size between numbers of the same shape and not between different words', () => {
    expect(sizeKey('+12')).toBe(sizeKey('+47'));
    expect(sizeKey('+12')).not.toBe(sizeKey('+123'));
    expect(sizeKey('x3')).not.toBe(sizeKey('+3'));
    const sizes = new WordSizes();
    expect(sizes.get('+12')).toBeNull();
    sizes.set('+12', { w: 60, h: 40 });
    expect(sizes.get('+99')).toEqual({ w: 60, h: 40 });
    expect(sizes.get('Splash!')).toBeNull();
  });

  it('never grows without limit', () => {
    const sizes = new WordSizes();
    for (let i = 0; i < SIZE_MEMORY * 3; i++) sizes.set(`word${'a'.repeat(i)}`, { w: i, h: 1 });
    sizes.set('last', { w: 7, h: 7 });
    expect(sizes.get('last')).toEqual({ w: 7, h: 7 });
  });
});

describe('setTextOnce: one redraw for words and colour', () => {
  const fake = (text: string, color: string) => {
    const t = {
      text,
      style: { color },
      redraws: 0,
      setText(v: string) {
        t.text = v;
        t.redraws++;
        return t;
      },
      updateText() {
        t.redraws++;
        return t;
      },
    };
    return t;
  };
  type Arg = Parameters<typeof setTextOnce>[0];

  it('redraws once when both change, once when one changes, never when neither does', () => {
    const both = fake('a', '#fff');
    setTextOnce(both as unknown as Arg, 'b', '#000');
    expect([both.text, both.style.color, both.redraws]).toEqual(['b', '#000', 1]);
    const colourOnly = fake('a', '#fff');
    setTextOnce(colourOnly as unknown as Arg, 'a', '#000');
    expect([colourOnly.style.color, colourOnly.redraws]).toEqual(['#000', 1]);
    const wordsOnly = fake('a', '#fff');
    setTextOnce(wordsOnly as unknown as Arg, 'b');
    expect([wordsOnly.text, wordsOnly.redraws]).toEqual(['b', 1]);
    const same = fake('a', '#fff');
    setTextOnce(same as unknown as Arg, 'a', '#fff');
    expect(same.redraws).toBe(0);
  });
});

describe('loaderHasPicture', () => {
  const file = (key: string, type = 'image') => ({ key, type });

  it("finds a picture in Phaser's own sets, in plain sets, and not elsewhere", () => {
    expect(loaderHasPicture({ list: { entries: [file('a')] } }, 'a')).toBe(true);
    expect(loaderHasPicture({ inflight: new Set([file('b')]) }, 'b')).toBe(true);
    expect(loaderHasPicture({ queue: [file('c', 'audio')] }, 'c')).toBe(false);
    expect(loaderHasPicture({ list: { entries: [] }, inflight: undefined }, 'a')).toBe(false);
  });
});

describe('scene guards', () => {
  it('does nothing while the screen is the way up it was built', () => {
    expect(turnPlan(false, 1280, 720, 'play')).toBe('none');
    expect(turnPlan(false, 1560, 720, 'play')).toBe('none');
    expect(turnPlan(true, 720, 1560, 'results')).toBe('none');
  });

  it('restarts on a turn during play, and waits during a wrap-up', () => {
    expect(turnPlan(false, 720, 1280, 'play')).toBe('restart');
    expect(turnPlan(true, 1280, 720, 'play')).toBe('restart');
    expect(turnPlan(false, 720, 1280, 'results')).toBe('wait');
  });

  it('suspends running sound when hidden and resumes only suspended sound when shown', () => {
    expect(hiddenAudioAction(true, 'running')).toBe('suspend');
    expect(hiddenAudioAction(true, 'suspended')).toBeNull();
    expect(hiddenAudioAction(false, 'suspended')).toBe('resume');
    expect(hiddenAudioAction(false, 'running')).toBeNull();
    expect(hiddenAudioAction(false, 'closed')).toBeNull();
  });
});

describe('warmFonts', () => {
  it('asks for every size of a type scale as a CSS font string', () => {
    const fonts = fontStrings({
      big: { fontStyle: '700', fontSize: '64px', fontFamily: 'Fredoka, sans-serif' },
      small: { fontStyle: '400', fontSize: '12px', fontFamily: 'Fredoka, sans-serif' },
    });
    expect(fonts).toEqual(['700 64px Fredoka, sans-serif', '400 12px Fredoka, sans-serif']);
  });
});
