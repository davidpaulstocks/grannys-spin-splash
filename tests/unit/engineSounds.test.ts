import { describe, expect, it } from 'vitest';

import { CHARGE_STEPS, CLASS_SOUND, ENGINE_SOUND } from '../../src/audio/engines/engineSounds.data';
import { classed, stepToSound, stepsCrossed } from '../../src/audio/engines/engineSound';
import type { EngineId } from '../../src/scenes/carnival/launchers/catalog.types';
import { ENGINES } from '../../src/scenes/carnival/launchers/engine.data';
import { ELASTIC, TETHER_LOOK } from '../../src/scenes/carnival/rig/band/tether.data';

const ids = Object.keys(ENGINES) as EngineId[];
const lengthOf = (r: readonly (readonly unknown[])[]): number =>
  Math.max(
    0,
    ...r.map((v) =>
      v[0] === 'noise' ? Number(v[4]) + Number(v[6] ?? 0) : Number(v[3]) + Number(v[5] ?? 0),
    ),
  );

describe('the engines’ sounds', () => {
  it('every engine but the sling has its own release; the sling keeps today’s twang', () => {
    expect(ENGINE_SOUND.sling.release).toEqual([]);
    const seen = new Set<string>();
    for (const e of ids.filter((x) => x !== 'sling')) {
      const r = ENGINE_SOUND[e].release;
      expect(r.length, e).toBeGreaterThan(0);
      expect(lengthOf(r), e).toBeLessThanOrEqual(1);
      seen.add(JSON.stringify(r));
    }
    expect(seen.size).toBe(ids.length - 1);
  });

  it('charges are short ticks; a crossbow latches, a wrist braces, a cannon tinks at full', () => {
    for (const e of ids) expect(lengthOf(ENGINE_SOUND[e].charge), e).toBeLessThanOrEqual(0.25);
    for (const e of ['crossbow', 'wrist', 'cannon', 'trebuchet', 'colossus'] as const)
      expect(ENGINE_SOUND[e].full.length, e).toBeGreaterThan(0);
  });

  it('plays a charge at each step the pull passes going up, never coming down', () => {
    expect(stepsCrossed(0, 0.3)).toEqual([0]);
    expect(stepsCrossed(0.3, 1)).toEqual([1, 2, 3]);
    expect(stepsCrossed(0.9, 0.2)).toEqual([]);
    expect(stepsCrossed(1, 1)).toEqual([]);
    expect(CHARGE_STEPS[CHARGE_STEPS.length - 1]).toBe(1);
  });

  it('sounds only the highest step a quick flick passes, once', () => {
    expect(stepToSound(0, 1)).toBe(CHARGE_STEPS.length - 1);
    expect(stepToSound(0.2, 0.6)).toBe(1);
    expect(stepToSound(0.6, 0.7)).toBeNull();
    expect(stepToSound(1, 0)).toBeNull();
  });

  it('sounds lower and a little louder for a bigger machine', () => {
    const r = ENGINE_SOUND.cannon.release;
    const low = classed(r, CLASS_SOUND[6].pitch);
    expect(low[0]?.[1]).toBeLessThan(Number(r[0]?.[1]));
    expect(CLASS_SOUND[6].level).toBeGreaterThan(CLASS_SOUND[1].level);
    expect(CLASS_SOUND[6].pitch).toBeLessThan(CLASS_SOUND[1].pitch);
  });
});

describe('the tethers', () => {
  it('draws the band as today for a sling and a machine with no band', () => {
    expect(TETHER_LOOK.elastic).toBe(ELASTIC);
    expect(TETHER_LOOK.none).toBe(ELASTIC);
  });

  it('two bands a side for a wrist, a straight thin cord for a crossbow, a thick rope for a ballista', () => {
    expect(TETHER_LOOK.double.twin).toBeGreaterThan(0);
    expect(TETHER_LOOK.string.taut).toBe(true);
    expect(TETHER_LOOK.string.thick).toBeLessThan(1);
    expect(TETHER_LOOK.rope.thick).toBeGreaterThan(1);
    expect(TETHER_LOOK.rope.kind).toBe('rope');
  });

  it('a string thrums short and fast, a rope slower and smaller; the rubber keeps its wobble', () => {
    const str = TETHER_LOOK.string.shiver;
    const rope = TETHER_LOOK.rope.shiver;
    expect(str && str.ms <= 200 && str.ms / str.periodMs >= 2 && str.ms / str.periodMs <= 3).toBe(
      true,
    );
    expect(str?.px ?? 9).toBeLessThanOrEqual(4);
    expect(rope?.px ?? 9).toBeLessThan(str?.px ?? 0);
    expect(rope?.periodMs ?? 0).toBeGreaterThan(str?.periodMs ?? 1e9);
    expect(TETHER_LOOK.elastic.shiver).toBeUndefined();
  });
});
