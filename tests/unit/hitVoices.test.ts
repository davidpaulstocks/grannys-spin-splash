import { describe, expect, it, vi } from 'vitest';

import { Conductor } from '../../src/audio/orchestra/Conductor';
import { EntranceDirector } from '../../src/audio/orchestra/EntranceDirector';
import type { InstrumentNote, InstrumentPlayer } from '../../src/audio/orchestra/instrumentPlayer';
import { OrchestraGraph } from '../../src/audio/orchestra/OrchestraGraph';
import type { InstrumentId } from '../../src/audio/orchestra/score.types';
import { seatBand } from '../../src/audio/orchestra/seating';
import { SquirtDirector } from '../../src/audio/orchestra/SquirtDirector';
import { fallbackVoice } from '../../src/audio/orchestra/synth/fallbackVoice';
import { isSynthInstrument } from '../../src/audio/orchestra/synth/registry';
import { CompositePlayer } from '../../src/audio/orchestra/synth/SynthPlayer';
import { resolveScore } from '../../src/audio/scores';

function param() {
  return {
    value: 0,
    setValueAtTime: vi.fn(),
    linearRampToValueAtTime: vi.fn(),
    exponentialRampToValueAtTime: vi.fn(),
    setTargetAtTime: vi.fn(),
    cancelScheduledValues: vi.fn(),
  };
}

/** A context just rich enough to seat a band. */
function fakeContext(): BaseAudioContext {
  const node = (extra: Record<string, unknown> = {}) => ({
    connect: vi.fn(),
    disconnect: vi.fn(),
    ...extra,
  });
  return {
    currentTime: 0,
    sampleRate: 8000,
    createGain: () => node({ gain: param() }),
    createOscillator: () =>
      node({ start: vi.fn(), stop: vi.fn(), frequency: param(), type: 'sine' }),
    createBiquadFilter: () => node({ frequency: param(), Q: param(), type: 'lowpass' }),
    createDynamicsCompressor: () =>
      node({
        threshold: param(),
        knee: param(),
        ratio: param(),
        attack: param(),
        release: param(),
      }),
    createConvolver: () => node({ buffer: null }),
    createBuffer: (_c: number, length: number) => ({
      getChannelData: () => new Float32Array(length),
    }),
    createStereoPanner: () => node({ pan: param() }),
    createWaveShaper: () => node({ curve: null, oversample: 'none' }),
  } as unknown as BaseAudioContext;
}

interface Played {
  readonly instrument: InstrumentId;
  readonly when: number;
  readonly gain: number;
}

/** Plays every hit on every seat of a band through the real conductor and squirt director. */
function hitEverySeat(worldId: string, awake: boolean): Played[][] {
  const ctx = fakeContext();
  const played: Played[] = [];
  const bank: InstrumentPlayer = {
    play(_c, _d, instrument, _midi, when, options: InstrumentNote) {
      played.push({ instrument, when, gain: options.gain });
    },
  };
  const score = resolveScore(worldId);
  const conductor = new Conductor(score, bank);
  const graph = new OrchestraGraph(ctx, {} as AudioNode);
  seatBand(graph, conductor, []);
  const entrances = new EntranceDirector();
  entrances.reset(0, conductor.metre.beatSeconds);
  const squirts = new SquirtDirector();
  const charges = new Array<number>(conductor.seatCount).fill(awake ? 0.6 : 0);
  squirts.mix(graph, charges, 0);
  const perSeat: Played[][] = [];
  for (let seat = 0; seat < conductor.seatCount; seat++) {
    played.length = 0;
    // Each seat is hit on its own bar, so the per-step limit and the entrance queue never interact.
    const step = 64 * (seat + 1);
    squirts.hit(ctx, graph, conductor, {
      spinner: seat,
      seat,
      step,
      origin: 0,
      charge: charges[seat] ?? 0,
      entrances,
    });
    perSeat.push([...played]);
  }
  return perSeat;
}

describe.each(['garden', 'kitchen', 'workshop'])('a hit in the %s', (worldId) => {
  const score = resolveScore(worldId);
  const conductor = new Conductor(score, { play: () => undefined });

  it.each([true, false])('plays the seat own instrument on every seat (playing: %s)', (awake) => {
    const perSeat = hitEverySeat(worldId, awake);
    expect(perSeat).toHaveLength(conductor.seatCount);
    perSeat.forEach((notes, seat) => {
      const part = score.seats.find((s) => s.id === score.lineup[seat]);
      const own = new Set<InstrumentId>([part?.spray ?? part?.instrument ?? 'piano']);
      expect(notes.length, `seat ${seat} is silent`).toBeGreaterThan(0);
      for (const note of notes) expect(own.has(note.instrument)).toBe(true);
    });
  });

  it('a hit on a musician already playing answers on the very next step, not a queued call', () => {
    const perSeat = hitEverySeat(worldId, true);
    perSeat.forEach((notes, seat) => {
      const first = Math.min(...notes.map((n) => n.when));
      const at = 64 * (seat + 1) * conductor.stepSeconds;
      expect(first).toBeLessThan(at + conductor.stepSeconds / 2);
    });
  });
});

describe('the wake-up call', () => {
  function firstHit(charge: number): number {
    const ctx = fakeContext();
    const conductor = new Conductor(resolveScore('garden'), { play: () => undefined });
    const graph = new OrchestraGraph(ctx, {} as AudioNode);
    seatBand(graph, conductor, []);
    const entrances = new EntranceDirector();
    entrances.reset(0, conductor.metre.beatSeconds);
    const arrive = vi.spyOn(entrances, 'arrive');
    const squirts = new SquirtDirector();
    squirts.mix(graph, new Array<number>(conductor.seatCount).fill(charge), 0);
    squirts.hit(ctx, graph, conductor, {
      spinner: 0,
      seat: 0,
      step: 8,
      origin: 0,
      charge,
      entrances,
    });
    return arrive.mock.calls.length;
  }

  it('is for a silent musician only: one already playing answers with its spray note', () => {
    expect(firstHit(0)).toBe(1);
    expect(firstHit(0.5)).toBe(0);
  });
});

describe('a recording that is not decoded yet', () => {
  it('is answered by a synth of its own timbre, so seats do not sound alike', () => {
    const synthSeen: InstrumentId[] = [];
    const synth: InstrumentPlayer = { play: (_c, _d, id) => void synthSeen.push(id) };
    const samples: InstrumentPlayer = { play: vi.fn() };
    const player = new CompositePlayer(synth, samples, () => false);
    for (const worldId of ['garden', 'kitchen', 'workshop']) {
      const score = resolveScore(worldId);
      const stands = new Set<InstrumentId>();
      for (const id of score.lineup) {
        const part = score.seats.find((s) => s.id === id);
        if (!part || isSynthInstrument(part.instrument)) continue;
        const stand = fallbackVoice(part.spray ?? part.instrument);
        expect(stand, `${worldId} ${part.instrument} has no stand-in`).not.toBeNull();
        stands.add(stand as InstrumentId);
        player.play(fakeContext(), {} as AudioNode, part.spray ?? part.instrument, 60, 0, {
          gain: 1,
        });
      }
      expect(stands.size).toBeGreaterThan(Math.floor(score.lineup.length / 3));
    }
    expect(samples.play).not.toHaveBeenCalled();
    expect(synthSeen.every((id) => isSynthInstrument(id))).toBe(true);
  });

  it('plays the recording once it is ready', () => {
    const synth: InstrumentPlayer = { play: vi.fn() };
    const samples: InstrumentPlayer = { play: vi.fn() };
    new CompositePlayer(synth, samples, () => true).play(
      fakeContext(),
      {} as AudioNode,
      'flute_sus',
      70,
      0,
      { gain: 1 },
    );
    expect(samples.play).toHaveBeenCalledTimes(1);
    expect(synth.play).not.toHaveBeenCalled();
  });
});
