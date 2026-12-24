import { describe, expect, it } from 'vitest';
import { ALIVE_MARKS_S, AliveMarks } from '../../src/systems/aliveMarks';
import { AUDIO_PROBE_AT_MS, AudioProbe, audioHeard } from '../../src/systems/audioProbe';

describe('AliveMarks', () => {
  it('reports each mark once, in order', () => {
    const a = new AliveMarks();
    expect(a.advance(14_900, true)).toEqual([]);
    expect(a.advance(15_200, true)).toEqual([15, 30]);
    expect(a.advance(100, true)).toEqual([]);
  });
  it('is eleven marks, 15 s to 8 min', () => {
    expect(ALIVE_MARKS_S).toHaveLength(11);
    expect(ALIVE_MARKS_S[0]).toBe(15);
    expect(ALIVE_MARKS_S[10]).toBe(480);
  });
  it('adds nothing while not live', () => {
    const a = new AliveMarks();
    expect(a.advance(600_000, false)).toEqual([]);
    expect(a.liveMs).toBe(0);
  });
  it('names every mark across a long session', () => {
    const a = new AliveMarks();
    expect(a.advance(500_000, true)).toEqual([...ALIVE_MARKS_S]);
  });
});

describe('AudioProbe', () => {
  it('fires once at the probe time with on or off', () => {
    const p = new AudioProbe();
    expect(p.advance(AUDIO_PROBE_AT_MS - 1, true, () => 'running')).toBeNull();
    expect(p.advance(1, true, () => 'running')).toBe('on');
    expect(p.advance(1000, true, () => 'running')).toBeNull();
  });
  it('reads anything but running as off, and waits while not live', () => {
    const p = new AudioProbe();
    expect(p.advance(99_999, false, () => 'running')).toBeNull();
    expect(p.advance(AUDIO_PROBE_AT_MS, true, () => 'suspended')).toBe('off');
    expect(audioHeard(undefined)).toBe('off');
  });
});
