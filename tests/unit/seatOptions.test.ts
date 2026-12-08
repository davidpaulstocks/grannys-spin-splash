import { afterEach, describe, expect, it, vi } from 'vitest';

import { Conductor } from '../../src/audio/orchestra/Conductor';
import { DOUBLING_GAIN } from '../../src/audio/orchestra/conductorTuning';
import { PLAIN_ROUTE } from '../../src/audio/orchestra/effects';
import type { InstrumentNote } from '../../src/audio/orchestra/instrumentPlayer';
import { OrchestraGraph } from '../../src/audio/orchestra/OrchestraGraph';
import type { Score, Tremolo } from '../../src/audio/orchestra/score.types';
import { seatBand } from '../../src/audio/orchestra/seating';
import { hzOf } from '../../src/audio/orchestra/synth/synthKit';
import { SynthPlayer } from '../../src/audio/orchestra/synth/SynthPlayer';
import { resolveScore } from '../../src/audio/scores';

const STEPS = 32;
const CENTS = 25;
const WOBBLE: Tremolo = { rateHz: 5, depth: 0.5 };

/** A recording stand-in for an AudioParam. */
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

/** A context just rich enough to build an OrchestraGraph, counting the oscillators it is asked for. */
function graphContext() {
  const oscillators: { start: ReturnType<typeof vi.fn>; stop: ReturnType<typeof vi.fn> }[] = [];
  const gains: { gain: ReturnType<typeof param> }[] = [];
  const node = (extra: Record<string, unknown> = {}) => ({
    connect: vi.fn(),
    disconnect: vi.fn(),
    ...extra,
  });
  const ctx = {
    currentTime: 0,
    sampleRate: 8000,
    createGain: () => {
      const made = node({ gain: param() }) as unknown as { gain: ReturnType<typeof param> };
      gains.push(made);
      return made;
    },
    createOscillator: () => {
      const made = node({ start: vi.fn(), stop: vi.fn(), frequency: param(), type: 'sine' });
      oscillators.push(made as unknown as (typeof oscillators)[number]);
      return made;
    },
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
  };
  return { ctx: ctx as unknown as BaseAudioContext, oscillators, gains };
}

afterEach(() => vi.restoreAllMocks());

describe('an entrance on the signal path', () => {
  const plan = {
    time: 1,
    level: 0.5,
    attackSeconds: 0.03,
    holdSeconds: 0.5,
    releaseSeconds: 0.25,
    lift: 1.5,
    liftSeconds: 2,
  };

  it('dips every channel but the newcomer and lifts the newcomer', () => {
    const { ctx, gains } = graphContext();
    const graph = new OrchestraGraph(ctx, {} as AudioNode);
    graph.channel('seat:0', 0, 1);
    graph.channel('seat:1', 0, 1);
    const touched = () => gains.filter((g) => g.gain.setTargetAtTime.mock.calls.length > 0);
    const before = touched().length;
    graph.entrance({ ...plan, exempt: ['seat:0'] });
    const moved = touched().slice(before);
    // One dip (seat:1: down, then back up) and one lift (seat:0: eased down from the lift).
    const dips = moved.filter((g) => g.gain.setTargetAtTime.mock.calls.length === 2);
    const lifts = moved.filter((g) => g.gain.setValueAtTime.mock.calls.some((c) => c[0] === 1.5));
    expect(dips).toHaveLength(1);
    expect(lifts).toHaveLength(1);
    expect(dips[0]).not.toBe(lifts[0]);
  });

  it('leaves the rest of the band alone when the entrance does not duck', () => {
    const { ctx, gains } = graphContext();
    const graph = new OrchestraGraph(ctx, {} as AudioNode);
    graph.channel('seat:0', 0, 1);
    graph.channel('seat:1', 0, 1);
    graph.entrance({ ...plan, level: 1, exempt: ['seat:0'] });
    const dipped = gains.filter((g) => g.gain.setTargetAtTime.mock.calls.length === 2);
    expect(dipped).toHaveLength(0);
  });
});

describe('tremolo on a channel', () => {
  it('builds a modulator for a channel that asks for one, and not for one that does not', () => {
    const { ctx, oscillators } = graphContext();
    const graph = new OrchestraGraph(ctx, {} as AudioNode);
    graph.channel('plain', 0, 1, 0, PLAIN_ROUTE);
    expect(oscillators).toHaveLength(0);
    graph.channel('wobbly', 0, 1, 0, PLAIN_ROUTE, WOBBLE);
    expect(oscillators).toHaveLength(1);
    expect(oscillators[0]?.start).toHaveBeenCalledTimes(1);
  });

  it('swings the level by half the depth around one minus half the depth', () => {
    const { ctx, gains } = graphContext();
    const graph = new OrchestraGraph(ctx, {} as AudioNode);
    const before = gains.length;
    graph.channel('wobbly', 0, 1, 0, PLAIN_ROUTE, WOBBLE);
    const values = gains.slice(before).map((g) => g.gain.value);
    expect(values).toContain(1 - WOBBLE.depth / 2);
    expect(values).toContain(WOBBLE.depth / 2);
  });

  it('stops its modulator when the channels are dropped', () => {
    const { ctx, oscillators } = graphContext();
    const graph = new OrchestraGraph(ctx, {} as AudioNode);
    graph.channel('wobbly', 0, 1, 0, PLAIN_ROUTE, WOBBLE);
    graph.resetChannels();
    expect(oscillators[0]?.stop).toHaveBeenCalledTimes(1);
  });

  it('seats a tremolo seat with a tremolo on both its channels, and a plain one without', () => {
    const score: Score = resolveScore('garden');
    const first = score.lineup[0];
    const withTremolo: Score = {
      ...score,
      seats: score.seats.map((seat) => (seat.id === first ? { ...seat, tremolo: WOBBLE } : seat)),
    };
    const conductor = new Conductor(withTremolo, { play: () => undefined }, 2);
    const channel = vi.fn();
    seatBand({ channel } as unknown as OrchestraGraph, conductor, [-1, 1]);
    const tremolos = channel.mock.calls.map((call) => call[5] as Tremolo | undefined);
    expect(tremolos.filter((t) => t !== undefined)).toEqual([WOBBLE, WOBBLE]);
    expect(conductor.seatTremolo(0)).toEqual(WOBBLE);
    expect(conductor.seatTremolo(1)).toBeUndefined();
  });
});

interface Heard {
  readonly instrument: string;
  readonly midi: number;
  readonly when: number;
  readonly options: InstrumentNote;
}

/** Plays two bars of `score` at full charge and records every note, humanising off. */
function listen(score: Score): Heard[] {
  vi.spyOn(Math, 'random').mockReturnValue(0);
  const heard: Heard[] = [];
  const bank = {
    play: (
      _c: unknown,
      _d: unknown,
      instrument: string,
      midi: number,
      when: number,
      options: InstrumentNote,
    ) => heard.push({ instrument, midi, when, options }),
  };
  const graph = { channel: () => ({}), duck: () => undefined } as unknown as OrchestraGraph;
  const conductor = new Conductor(score, bank, 1);
  const charges = [1];
  for (let step = 0; step < STEPS; step++) {
    const time = conductor.timeOfStep(step, 0);
    conductor.scheduleStep({} as BaseAudioContext, graph, step, time, {
      charges,
      frenzy: false,
      finale: false,
    });
  }
  return heard;
}

describe('detuneCents on a seat', () => {
  const garden = resolveScore('garden');
  const doubled: Score = {
    ...garden,
    seats: garden.seats.map((seat) => ({ ...seat, detuneCents: CENTS })),
  };

  it('adds nothing to a score that does not ask', () => {
    const heard = listen(garden);
    expect(heard.length).toBeGreaterThan(0);
    expect(heard.every((note) => note.options.detuneCents === undefined)).toBe(true);
  });

  it('doubles every note of the seat with a quieter copy that many cents sharp', () => {
    const plain = listen(garden);
    const heard = listen(doubled);
    const copies = heard.filter((note) => note.options.detuneCents !== undefined);
    expect(copies.length).toBeGreaterThan(0);
    // The always-on bed is not a seat, so only the seat's notes are doubled.
    expect(heard.length).toBe(plain.length + copies.length);
    for (const copy of copies) {
      const note = heard[heard.indexOf(copy) - 1];
      expect(note?.options.detuneCents).toBeUndefined();
      expect(copy.instrument).toBe(note?.instrument);
      expect(copy.midi).toBe(note?.midi);
      expect(copy.when).toBe(note?.when);
      expect(copy.options.detuneCents).toBe(CENTS);
      expect(copy.options.gain).toBeCloseTo((note?.options.gain ?? 0) * DOUBLING_GAIN);
    }
  });

  it('sounds a synth voice the right pitch ratio sharp', () => {
    const play = (detuneCents: number | undefined) => {
      const oscillators: { frequency: { value: number } }[] = [];
      const node = (extra: Record<string, unknown> = {}) => ({
        connect: vi.fn(),
        ...extra,
      });
      const ctx = {
        currentTime: 0,
        createGain: () => node({ gain: param() }),
        createOscillator: () => {
          const made = node({
            frequency: param(),
            detune: param(),
            start: vi.fn(),
            stop: vi.fn(),
          });
          oscillators.push(made as unknown as (typeof oscillators)[number]);
          return made;
        },
        createBiquadFilter: () => node({ frequency: param(), Q: param() }),
      } as unknown as BaseAudioContext;
      new SynthPlayer().play(ctx, {} as AudioNode, 'syn_pluck', 60, 1, {
        gain: 1,
        ...(detuneCents === undefined ? {} : { detuneCents }),
      });
      return oscillators[0]?.frequency.value ?? 0;
    };
    const ratio = play(CENTS) / play(undefined);
    expect(ratio).toBeCloseTo(Math.pow(2, CENTS / 1200));
    expect(play(100)).toBeCloseTo(hzOf(61));
  });
});
