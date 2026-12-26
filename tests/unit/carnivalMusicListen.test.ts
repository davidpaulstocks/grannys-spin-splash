import { describe, expect, it } from 'vitest';

import { metreOf } from '../../src/audio/orchestra/metre';
import { SCORES } from '../../src/audio/scores';
import { LAYERS, THEME } from '../../src/scenes/carnival/music/build.data';
import { voiceFor } from '../../src/scenes/carnival/music/voiceFor';
import { STAMP_AT_MS, WIN } from '../../src/scenes/carnival/win/win.data';
import {
  CARNIVAL_BARS,
  cageUrgency,
  carnivalProgramme,
  carnivalStageAt,
  listenSource,
  stageStarts,
} from '../../src/scenes/listen/carnivalProgramme';
import { extraRow, listenLayout } from '../../src/scenes/listen/listenLayout';

const GARDEN_BAR = 2.5;
const GARDEN_BEAT = 0.625;

describe("the listening page's Carnival programme", () => {
  const cues = carnivalProgramme(GARDEN_BAR, GARDEN_BEAT);
  const at = (kind: string) => cues.filter((c) => c.kind === kind);

  it("is in time order: a child's pace for four bars (each splash a note), a cascade, two quiet bars, then on again", () => {
    expect(cues.map((c) => c.at)).toEqual([...cues.map((c) => c.at)].sort((a, b) => a - b));
    const s = stageStarts(GARDEN_BAR);
    const inBar = (bar: number) =>
      at('splat').filter(
        (c) => c.at >= s.waves + bar * GARDEN_BAR && c.at < s.waves + (bar + 1) * GARDEN_BAR,
      );
    for (const bar of [0, 1, 2, 3, 7]) {
      const splats = inBar(bar);
      expect(splats.length, `bar ${bar}`).toBeGreaterThanOrEqual(1);
      for (let i = 1; i < splats.length; i++)
        expect(((splats[i]?.at ?? 0) - (splats[i - 1]?.at ?? 0)) * 1000).toBeGreaterThanOrEqual(
          THEME.runGapMs,
        );
    }
    const cascade = inBar(4);
    expect(cascade.length).toBeGreaterThanOrEqual(LAYERS.rushHits);
    for (let i = 1; i < cascade.length; i++)
      expect(((cascade[i]?.at ?? 0) - (cascade[i - 1]?.at ?? 0)) * 1000).toBeLessThan(
        THEME.runGapMs,
      );
    expect(inBar(5)).toHaveLength(0);
    expect(inBar(6)).toHaveLength(0);
    expect(CARNIVAL_BARS.waves).toBe(8);
    expect(at('clear').map((c) => c.wave)).toEqual([1, 2, 3, 4, 5]);
    expect(at('hurt')).toHaveLength(1);
  });
  it('splashes off the beat on purpose, through every voice', () => {
    const voices = new Set(at('splat').map((c) => (c.source ? voiceFor(c.source) : '')));
    expect(voices).toEqual(new Set(['soft', 'hard', 'treasure', 'air', 'sneak', 'heavy']));
    const s = stageStarts(GARDEN_BAR);
    const first = at('splat')[0]?.at ?? 0;
    expect(((first - s.waves) / (GARDEN_BEAT / 2)) % 1).toBeGreaterThan(0.2);
    expect(voiceFor(listenSource(0, 0))).toBe('soft');
  });
  it('plays the boss as a drum duet down to nothing, then the last blow, the cage and the burst', () => {
    const shares = at('bossHit').map((c) => c.share ?? 1);
    expect(shares[0]).toBeGreaterThan(0.9);
    expect([...shares].sort((a, b) => b - a)).toEqual(shares);
    expect(new Set(at('bossHit').map((c) => c.hit))).toEqual(new Set(['body', 'weak', 'muted']));
    const order = ['final', 'cage', 'crack', 'burst', 'rollCall', 'end', 'done'];
    const firsts = order.map((k) => at(k)[0]?.at ?? -1);
    expect([...firsts].sort((a, b) => a - b)).toEqual(firsts);
    expect(at('crack')).toHaveLength(2);
    const burst = at('burst')[0]?.at ?? 0;
    // The roll-call as the freed singer lands in the band's pip, and the end of the end-of-place moment.
    expect((at('rollCall')[0]?.at ?? 0) - burst).toBeCloseTo(
      (WIN.burstHoldMs + STAMP_AT_MS) / 1000,
      2,
    );
    expect((at('end')[0]?.at ?? 0) - burst).toBeCloseTo((WIN.burstHoldMs + WIN.totalMs) / 1000, 2);
    expect((at('end')[0]?.at ?? 0) - burst).toBeCloseTo(3.3, 2); // 4.6 s before the end of a place was compressed (playtest 25f)
  });
  it('names each stage and runs the cage from calm to racing', () => {
    const s = stageStarts(GARDEN_BAR);
    expect(carnivalStageAt(0, GARDEN_BAR)).toBe('hum');
    expect(carnivalStageAt(s.waves + 1, GARDEN_BAR)).toBe('waves');
    expect(carnivalStageAt(s.boss + 1, GARDEN_BAR)).toBe('boss');
    expect(carnivalStageAt(s.cage + 1, GARDEN_BAR)).toBe('cage');
    expect(carnivalStageAt(s.burst + 1, GARDEN_BAR)).toBe('burst');
    expect(carnivalStageAt(s.burst + 9, GARDEN_BAR)).toBe('seam');
    expect(cageUrgency(s.cage, GARDEN_BAR)).toBe(0);
    expect(cageUrgency(s.burst, GARDEN_BAR)).toBe(1);
    expect(CARNIVAL_BARS.waves).toBe(8);
  });
  it('is under a minute and a quarter in every world', () => {
    for (const score of SCORES) {
      const m = metreOf(score, score.bpm);
      const all = carnivalProgramme(m.stepsPerBar * m.stepSeconds, m.beatSeconds);
      expect(all.at(-1)?.kind).toBe('done');
      expect(all.at(-1)?.at ?? 99).toBeLessThan(75);
    }
  });
  it('fits its three extra buttons in any view', () => {
    for (const portrait of [true, false]) {
      const layout = listenLayout({ top: 0, left: 0, portrait });
      const width = portrait ? 720 : 1280;
      const row = extraRow(layout, width);
      expect(row.spacing * 2 + row.width).toBeLessThanOrEqual(width);
      expect(row.spacing).toBeGreaterThan(row.width);
    }
  });
});
