import { describe, expect, it, vi } from 'vitest';

import { familyOf } from '../../src/audio/orchestra/families';
import { INSTRUMENT_ICON_IDS, iconFor } from '../../src/audio/orchestra/icons';
import type { InstrumentPlayer } from '../../src/audio/orchestra/instrumentPlayer';
import type { InstrumentId, SynthInstrumentId } from '../../src/audio/orchestra/score.types';
import {
  isSynthInstrument,
  isUnpitchedSynth,
  SYNTH_INSTRUMENT_IDS,
  SYNTH_VOICES,
} from '../../src/audio/orchestra/synth/registry';
import { CompositePlayer, SynthPlayer } from '../../src/audio/orchestra/synth/SynthPlayer';
import { MAX_SYNTH_VOICES } from '../../src/audio/orchestra/synth/synthKit.data';
import { VoiceBudget } from '../../src/audio/orchestra/synth/VoiceBudget';
import { synthPhrase } from '../../src/scenes/listen/auditions';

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

/** What a fake context built and what it started and stopped. */
function fakeContext() {
  const sources: { start: ReturnType<typeof vi.fn>; stop: ReturnType<typeof vi.fn> }[] = [];
  const connections: unknown[] = [];
  const node = (extra: Record<string, unknown> = {}) => ({
    connect: (to: unknown) => connections.push(to),
    disconnect: vi.fn(),
    ...extra,
  });
  const source = (extra: Record<string, unknown> = {}) => {
    const made = node({ start: vi.fn(), stop: vi.fn(), ...extra });
    sources.push(made as unknown as (typeof sources)[number]);
    return made;
  };
  const ctx = {
    currentTime: 0,
    sampleRate: 8000,
    createGain: () => node({ gain: param() }),
    createOscillator: () =>
      source({ frequency: param(), detune: param(), type: 'sine', setPeriodicWave: vi.fn() }),
    createBiquadFilter: () => node({ frequency: param(), Q: param(), type: 'lowpass' }),
    createBufferSource: () => source({ playbackRate: param(), buffer: null, loop: false }),
    createBuffer: (_channels: number, length: number) => ({
      getChannelData: () => new Float32Array(length),
    }),
    createPeriodicWave: () => ({}),
    createStereoPanner: () => node({ pan: param() }),
  };
  return { ctx: ctx as unknown as BaseAudioContext, sources, connections };
}

const NOTE = { gain: 1, holdSeconds: 0.5 } as const;
const MIDI = 60;
const WHEN = 1;

describe('synthesised instruments', () => {
  it('has a voice, a family and a picture for every id', () => {
    expect(SYNTH_INSTRUMENT_IDS.length).toBeGreaterThanOrEqual(31);
    for (const id of SYNTH_INSTRUMENT_IDS) {
      expect(SYNTH_VOICES[id], id).toBeDefined();
      expect(isSynthInstrument(id)).toBe(true);
      expect(familyOf(id)).toBeDefined();
      const picture = iconFor({ instrument: id } as Parameters<typeof iconFor>[0]);
      expect(INSTRUMENT_ICON_IDS, id).toContain(picture);
    }
  });

  it('keeps recorded instruments out of the synth', () => {
    expect(isSynthInstrument('violin_sus')).toBe(false);
    expect(isSynthInstrument('kick')).toBe(false);
  });

  it.each(SYNTH_INSTRUMENT_IDS)(
    '%s builds, connects to the destination and stops every source it starts',
    (id) => {
      const { ctx, sources, connections } = fakeContext();
      const dest = { tag: 'dest' } as unknown as AudioNode;
      new SynthPlayer().play(ctx, dest, id, MIDI, WHEN, NOTE);
      expect(connections).toContain(dest);
      expect(sources.length).toBeGreaterThan(0);
      for (const source of sources) {
        expect(source.start).toHaveBeenCalledTimes(1);
        expect(source.stop).toHaveBeenCalledTimes(1);
        const stopAt = source.stop.mock.calls[0]?.[0] as number;
        expect(stopAt).toBeGreaterThan(WHEN);
        expect(stopAt).toBeLessThanOrEqual(SYNTH_VOICES[id].endOf(WHEN, NOTE.holdSeconds) + 1e-9);
      }
    },
  );

  it('plays an unheld voice for its natural length and a held one for its hold', () => {
    const voice = SYNTH_VOICES.syn_pad;
    expect(voice.endOf(WHEN, 3)).toBeGreaterThan(voice.endOf(WHEN, 1));
    expect(voice.endOf(WHEN, undefined)).toBeGreaterThan(WHEN);
  });

  it('gives the theremin a slide from its last pitch, and not the first note', () => {
    const dest = {} as unknown as AudioNode;
    const player = new SynthPlayer();
    const first = fakeContext();
    player.play(first.ctx, dest, 'syn_theremin', 60, WHEN, NOTE);
    const second = fakeContext();
    player.play(second.ctx, dest, 'syn_theremin', 67, WHEN + 0.5, NOTE);
    const slid = (fake: ReturnType<typeof fakeContext>) =>
      (fake.sources[0] as unknown as { frequency: ReturnType<typeof param> }).frequency
        .exponentialRampToValueAtTime;
    expect(slid(first)).not.toHaveBeenCalled();
    expect(slid(second)).toHaveBeenCalledTimes(1);
  });

  it('gives every voice a phrase to audition', () => {
    for (const id of SYNTH_INSTRUMENT_IDS) {
      const phrase = synthPhrase(id);
      expect(phrase.notes.length, id).toBeGreaterThan(0);
      expect(phrase.seconds).toBeGreaterThan(0);
    }
  });
});

describe('the voice cap', () => {
  it('refuses the voice over the cap and never cuts one off', () => {
    const { ctx, sources } = fakeContext();
    const player = new SynthPlayer();
    const dest = {} as unknown as AudioNode;
    // syn_pluck is one oscillator, so the oscillators built count the voices built.
    for (let i = 0; i < MAX_SYNTH_VOICES + 1; i++) {
      player.play(ctx, dest, 'syn_pluck', MIDI, WHEN, { gain: 1 });
    }
    expect(sources.length).toBe(MAX_SYNTH_VOICES);
    for (const source of sources) expect(source.stop).toHaveBeenCalledTimes(1);
  });

  it('counts voices at the moment a new one starts, not all that were ever scheduled', () => {
    const budget = new VoiceBudget(2);
    expect(budget.tryAcquire(0, 1, 2)).toBe(true);
    expect(budget.tryAcquire(0, 1, 2)).toBe(true);
    expect(budget.tryAcquire(0, 1.5, 3)).toBe(false);
    // After the first two have ended there is room again.
    expect(budget.tryAcquire(0, 2, 3)).toBe(true);
    // And voices that ended before "now" are forgotten.
    expect(budget.tryAcquire(5, 5, 6)).toBe(true);
  });
});

describe('the composite player', () => {
  it('sends syn_ ids to the synth and everything else to the recordings', () => {
    const synth = { play: vi.fn() } satisfies InstrumentPlayer;
    const samples = { play: vi.fn() } satisfies InstrumentPlayer;
    const composite = new CompositePlayer(synth, samples);
    const { ctx } = fakeContext();
    const dest = {} as unknown as AudioNode;
    const play = (id: InstrumentId) => composite.play(ctx, dest, id, MIDI, WHEN, { gain: 1 });
    play('syn_kick_808' satisfies SynthInstrumentId);
    play('violin_sus');
    play('kick');
    expect(synth.play).toHaveBeenCalledTimes(1);
    expect(samples.play).toHaveBeenCalledTimes(2);
    expect(synth.play.mock.calls[0]?.[2]).toBe('syn_kick_808');
  });
});

describe('isUnpitchedSynth', () => {
  it('marks drums, shouts, zap and riser as unpitched and tuned voices as pitched', () => {
    for (const id of [
      'syn_kick_808',
      'syn_snare',
      'syn_hat',
      'syn_shout_hey',
      'syn_zap',
      'syn_riser',
      'syn_tom',
    ] as const)
      expect(isUnpitchedSynth(id), id).toBe(true);
    for (const id of [
      'syn_bass_saw',
      'syn_accordion',
      'syn_vox_ooh',
      'syn_pad',
      'syn_whistle',
    ] as const)
      expect(isUnpitchedSynth(id), id).toBe(false);
    expect(isUnpitchedSynth('flute_sus')).toBe(false);
  });
});
