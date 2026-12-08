import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { Conductor } from '../../src/audio/orchestra/Conductor';
import {
  HALL_ROOM,
  resolveRoom,
  type OrchestraGraph,
} from '../../src/audio/orchestra/OrchestraGraph';
import {
  ORCHESTRAL_PALETTE,
  PITCHED_ROLES,
  resolvePalette,
  ROLE_RANGES,
  UNPITCHED_ROLES,
} from '../../src/audio/orchestra/palette';
import { STEPS_PER_BAR } from '../../src/audio/orchestra/pattern';
import type { SampleBank } from '../../src/audio/orchestra/SampleBank';
import {
  BARS_PER_FORM,
  type InstrumentId,
  type PaletteRole,
} from '../../src/audio/orchestra/score.types';
import { isInScale, pitchClass } from '../../src/audio/orchestra/theory';
import { isSynthInstrument, isUnpitchedSynth } from '../../src/audio/orchestra/synth/registry';
import { ALL_SCORES, FINALE_SCORE, resolveScore, SCORES } from '../../src/audio/scores';
import { SHANTY_TUNE } from '../../src/audio/scores/ship';
import { GRANNY_THEME } from '../../src/audio/scores/theme';

interface Played {
  readonly instrument: string;
  readonly midi: number;
  readonly gain: number;
}

/** A stand-in for the graph with all of `OrchestraGraph`'s public surface the Conductor may call; `duck` records its times. */
function fakeGraph(duckTimes: number[]): OrchestraGraph {
  const graph = {
    channel: () => ({}),
    duck: (time: number) => void duckTimes.push(time),
    setFx: () => undefined,
    setFullness: () => undefined,
    setLevel: () => undefined,
    setRoom: () => undefined,
    setArc: () => undefined,
    silence: () => undefined,
    resetChannels: () => undefined,
  };
  return graph as unknown as OrchestraGraph;
}

/** Runs a score through its whole form with every musician at the given charge and records each note. */
function perform(
  scoreId: string,
  charge: number,
  flags = { frenzy: false, finale: false },
  duckTimes: number[] = [],
): Played[] {
  const played: Played[] = [];
  const bank = {
    play: (
      _c: unknown,
      _d: unknown,
      instrument: string,
      midi: number,
      _w: number,
      o: { gain: number },
    ) => played.push({ instrument, midi, gain: o.gain }),
  } as unknown as SampleBank;
  const graph = fakeGraph(duckTimes);
  const score = resolveScore(scoreId);
  const conductor = new Conductor(score, bank);
  const charges = new Array<number>(conductor.seatCount).fill(charge);
  for (let step = 0; step < STEPS_PER_BAR * BARS_PER_FORM; step++) {
    conductor.scheduleStep({} as BaseAudioContext, graph, step, step, { charges, ...flags });
  }
  return played;
}

// Every score, the Grand Finale's included, passes the general checks.
describe.each(ALL_SCORES.map((score) => [score.id, score] as const))('score: %s', (id, score) => {
  it('compiles', () => {
    expect(() => perform(id, 1)).not.toThrow();
  });

  it('ducks the band when a ducking seat plays, if the score has fx.duck', () => {
    if (!score.fx?.duck) return;
    const duckTimes: number[] = [];
    perform(id, 1, { frenzy: false, finale: false }, duckTimes);
    expect(duckTimes.length).toBeGreaterThan(0);
  });

  it('stays in its key in every tier, the finale and the frenzy', () => {
    const tonic = pitchClass(score.tonic);
    const everything = [
      ...perform(id, 0.2),
      ...perform(id, 0.6),
      ...perform(id, 1, { frenzy: true, finale: true }),
    ];
    const strays = everything.filter((n) => n.midi > 0 && !isInScale(n.midi, tonic, score.mode));
    expect(strays).toEqual([]);
  });

  it('keeps every pitched note inside a playable range', () => {
    const pitched = perform(id, 1, { frenzy: true, finale: true }).filter((n) => n.midi > 0);
    expect(Math.min(...pitched.map((n) => n.midi))).toBeGreaterThanOrEqual(26);
    expect(Math.max(...pitched.map((n) => n.midi))).toBeLessThanOrEqual(100);
  });

  it('adds music as musicians wake: silent wall < waking < spinning < full speed', () => {
    const counts = [0, 0.2, 0.6, 1].map((charge) => perform(id, charge).length);
    expect(counts[0]).toBeGreaterThan(0); // the bed never stops
    expect(counts[1]).toBeGreaterThan(counts[0] ?? 0);
    expect(counts[2]).toBeGreaterThan(counts[1] ?? 0);
    expect(counts[3]).toBeGreaterThan(counts[2] ?? 0);
  });

  it('gives every seat a unique id and a name to show the player', () => {
    const ids = score.seats.map((seat) => seat.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(score.seats.every((seat) => seat.name.length > 0)).toBe(true);
  });
});

/** What each recorded instrument is and how far it reaches, read from the shipped sprite indexes. */
interface RecordedInstrument {
  readonly pitched: boolean;
  readonly low: number;
  readonly high: number;
}

function readBank(path: string): Map<string, RecordedInstrument> {
  const index = JSON.parse(readFileSync(path, 'utf8')) as {
    instruments: Record<string, { pitched: boolean; samples: readonly { midi: number | null }[] }>;
  };
  return new Map(
    Object.entries(index.instruments).map(([id, instrument]) => {
      const notes = instrument.samples.flatMap((s) => (s.midi === null ? [] : [s.midi]));
      return [
        id,
        { pitched: instrument.pitched, low: Math.min(...notes), high: Math.max(...notes) },
      ] as const;
    }),
  );
}

const ORCHESTRA = readBank('public/audio/orchestra.json');
const KITCHEN = readBank('public/audio/bands/kitchen.json');
const KIT = readBank('public/audio/bands/kit.json');

/** Every bank loads at boot whatever the venue (SampleBank, BAND_SPRITES), so any venue's set pieces may use any recorded instrument. */
const ALL_BANKS = [ORCHESTRA, KITCHEN, KIT];

/** How far beyond its recorded notes an instrument may be retuned before it stops sounding like itself. */
const MAX_RETUNE_SEMITONES = 12;

function recorded(_venue: string, instrument: InstrumentId): RecordedInstrument | undefined {
  // A synthesised instrument is always loadable and has no recorded range to retune from.
  if (isSynthInstrument(instrument)) {
    return { pitched: !isUnpitchedSynth(instrument), low: -Infinity, high: Infinity };
  }
  for (const bank of ALL_BANKS) {
    const found = bank.get(instrument);
    if (found) return found;
  }
  return undefined;
}

describe('rooms and palettes', () => {
  it('gives Garden the hall and the orchestra', () => {
    const garden = resolveScore('garden');
    expect(resolveRoom(garden)).toEqual(HALL_ROOM);
    expect(resolvePalette(garden).instruments).toEqual(ORCHESTRAL_PALETTE);
    expect(resolvePalette(garden).leadDrive).toBe(0);
    for (const role of Object.keys(ORCHESTRAL_PALETTE) as PaletteRole[]) {
      expect(resolvePalette(garden).shift(role)).toBe(0);
    }
  });

  it('puts each band in a different room from the hall, as specified', () => {
    const hall = HALL_ROOM;
    const send = (id: string): number =>
      resolveRoom(resolveScore(id)).reverbSendMin / hall.reverbSendMin;
    expect(send('kitchen')).toBeCloseTo(0.5);
    expect(send('workshop')).toBeCloseTo(0.25);
    expect(send('funfair')).toBeCloseTo(2 / 3);
    expect(send('disco')).toBeGreaterThan(1);
    expect(send('ship')).toBeCloseTo(0.3);
    expect(resolveRoom(resolveScore('ship')).toneMinHz).toBeGreaterThanOrEqual(6500 - 1);
    expect(resolveRoom(resolveScore('workshop')).toneMinHz).toBeGreaterThanOrEqual(7000 - 1);
    expect(resolveRoom(resolveScore('disco')).toneMinHz).toBeGreaterThanOrEqual(6000 - 1);
    for (const score of SCORES) {
      const room = resolveRoom(score);
      expect(room.reverbSendMax).toBeGreaterThanOrEqual(room.reverbSendMin);
      expect(room.toneMinHz).toBeGreaterThan(0);
    }
  });

  describe.each(ALL_SCORES.map((score) => [score.id, score] as const))(
    'palette: %s',
    (id, score) => {
      const palette = resolvePalette(score);
      const roles = Object.keys(ORCHESTRAL_PALETTE) as PaletteRole[];

      it('names an instrument the venue can load for every role', () => {
        for (const role of roles) {
          expect(
            recorded(id, palette.instruments[role]),
            `${role}: ${palette.instruments[role]}`,
          ).toBeDefined();
        }
      });

      it('puts unpitched roles on unpitched instruments and pitched roles on pitched ones', () => {
        for (const role of UNPITCHED_ROLES) {
          expect(recorded(id, palette.instruments[role])?.pitched, role).toBe(false);
        }
        for (const role of PITCHED_ROLES) {
          expect(recorded(id, palette.instruments[role])?.pitched, role).toBe(true);
        }
      });

      it('keeps every pitched role within retuning distance of what the instrument recorded', () => {
        const pitchedRoles: PaletteRole[] = [...PITCHED_ROLES];
        if (recorded(id, palette.instruments.boom)?.pitched) pitchedRoles.push('boom');
        for (const role of pitchedRoles) {
          const range = ROLE_RANGES[role];
          const instrument = recorded(id, palette.instruments[role]);
          if (!range || !instrument) throw new Error(`no range for ${role}`);
          const shift = palette.shift(role);
          expect(Math.abs(shift % 12), `${role} shift stays in key`).toBe(0);
          expect(range.low + shift, `${role} low`).toBeGreaterThanOrEqual(
            instrument.low - MAX_RETUNE_SEMITONES,
          );
          expect(range.high + shift, `${role} high`).toBeLessThanOrEqual(
            instrument.high + MAX_RETUNE_SEMITONES,
          );
        }
      });
    },
  );

  it('seats the Workshop as a rock band: drums, bass, rhythm guitar, lead guitar first', () => {
    const workshop = resolveScore('workshop');
    expect(workshop.lineup.slice(0, 4)).toEqual(['drums', 'bass', 'rhythm', 'lead']);
    expect(workshop.bpm).toBeLessThanOrEqual(140);
    expect(workshop.seats).toHaveLength(15);
    expect(new Set(workshop.lineup)).toEqual(new Set(workshop.seats.map((seat) => seat.id)));
    const drums = workshop.seats.find((seat) => seat.id === 'drums');
    const loudest = Math.max(...workshop.seats.map((seat) => seat.level));
    expect(drums?.level).toBe(loudest);
  });

  it('plays the Workshop guitars through the amp in the frenzy too', () => {
    const driven = resolveScore('workshop').frenzy.filter((l) => (l.drive ?? 0) > 0);
    expect(driven.length).toBeGreaterThanOrEqual(2);
  });

  it('seats the Pirate Ship as a shanty crew with one tune that everyone carries', () => {
    const ship = resolveScore('ship');
    expect(ship.lineup.slice(0, 4)).toEqual(['bass', 'stomp', 'shantyman', 'crew']);
    expect(ship.seats).toHaveLength(18);
    const seat = (id: string) => ship.seats.find((s) => s.id === id);
    expect(seat('bass')?.instrument).toBe('bass_pizz');
    // The shantyman (a fiddle with a voice on the same notes) sings the whole tune, with no bar's rest.
    expect(seat('shantyman')?.instrument).toBe('violin_sus');
    expect(seat('shantyman')?.bars).toEqual(SHANTY_TUNE);
    expect(SHANTY_TUNE.every((bar) => bar !== '.')).toBe(true);
    expect(seat('shantyman')?.with?.map((l) => l.instrument)).toContain('syn_vox_aah');
    // The tune is a sequence: bars 3 and 4 are bars 1 and 2 a step lower, and it ends on the home note.
    expect(
      SHANTY_TUNE[7]
        ?.split(' ')
        .filter((token) => /\d/.test(token))
        .pop(),
    ).toBe('1');
    // The crew and the whistle sing that same tune, not lines of their own.
    const crew = seat('crew');
    expect(crew?.instrument).toBe('syn_vox_ooh');
    crew?.bars.forEach((bar, i) => {
      if (bar !== '.') expect(bar, `crew bar ${i + 1}`).toBe(SHANTY_TUNE[i]);
    });
    expect(crew?.with?.map((l) => l.instrument)).toEqual(
      expect.arrayContaining(['syn_shout_hey', 'syn_shout_ho']),
    );
    expect(seat('whistle')?.bars).toEqual(SHANTY_TUNE);
    // Plain chords from the first note: a shanty is not suspended.
    expect(ship.suspendUntilFull ?? false).toBe(false);
    expect(ship.bpm).toBeGreaterThanOrEqual(96);
    expect(ship.bpm).toBeLessThanOrEqual(108);
    expect(ship.stepsPerBar ?? 16).toBe(16);
    expect(ship.swing ?? 0).toBe(0);
  });

  it('seats the Jungle as an Afro-Cuban 12/8 band: bell, drum, kalimba and shaker first, eighteen in all', () => {
    const jungle = resolveScore('jungle');
    expect(jungle.id).toBe('jungle');
    expect(jungle.lineup.slice(0, 4)).toEqual(['bell', 'drum', 'kalimba', 'shaker']);
    expect(jungle.stepsPerBar).toBe(12);
    expect(jungle.stepsPerBeat).toBe(3);
    expect(jungle.seats).toHaveLength(18);
    expect(new Set(jungle.lineup).size).toBe(18);
    expect(jungle.bpm).toBe(120);
  });

  it('seats the Castle as a Renaissance dance: tabor, drone, recorder and lute first, eighteen in all', () => {
    const castle = resolveScore('castle');
    expect(castle.id).toBe('castle');
    expect(castle.lineup.slice(0, 4)).toEqual(['tabor', 'drone', 'recorder', 'lute']);
    expect(castle.seats).toHaveLength(18);
    expect(new Set(castle.lineup)).toEqual(new Set(castle.seats.map((seat) => seat.id)));
    expect(castle.mode).toBe('mixolydian');
    expect(castle.bpm).toBe(108);
    expect(castle.suspendUntilFull).toBeUndefined();
    expect(resolveRoom(castle).reverbSendMin).toBeGreaterThan(HALL_ROOM.reverbSendMin);
  });

  it.each([
    'beach',
    'saloon',
    'haunted',
    'toyshop',
    'sea',
    'dino',
    'space',
    'stadium',
    'antarctica',
    'desert',
    'speedboat',
    'office',
    'cricket',
    'bowling',
    'car',
    'train',
    'mountains',
  ])('seats %s as a full band with a key and tempo of its own', (id) => {
    const score = resolveScore(id);
    expect(score.id).toBe(id);
    expect(score.seats).toHaveLength(18);
    expect([...score.lineup].sort()).toEqual(score.seats.map((seat) => seat.id).sort());
    const triple = `${score.tonic} ${score.mode} ${score.bpm}`;
    const others = SCORES.filter((other) => other !== score).map(
      (other) => `${other.tonic} ${other.mode} ${other.bpm}`,
    );
    expect(others).not.toContain(triple);
  });

  it('trims no band by more than a modest step either way', () => {
    for (const score of ALL_SCORES) {
      expect(score.trim ?? 1, score.id).toBeGreaterThanOrEqual(0.8);
      expect(score.trim ?? 1, score.id).toBeLessThanOrEqual(1.4);
    }
  });
});

describe('the Grand Finale', () => {
  it('is not any world, and resolves by its own id', () => {
    expect(SCORES.map((s) => s.id)).not.toContain('finale');
    expect(resolveScore('finale')).toBe(FINALE_SCORE);
  });

  it('has twenty-five seats, one per bandleader, named by their world ids, in journey order', async () => {
    const { MAP_PLACES } = await import('../../src/entities/world/mapPlaces.data');
    expect(FINALE_SCORE.seats).toHaveLength(25);
    expect(FINALE_SCORE.lineup).toEqual(MAP_PLACES.map((p) => p.id));
    expect([...FINALE_SCORE.lineup].sort()).toEqual(FINALE_SCORE.seats.map((s) => s.id).sort());
  });

  it("is G major at 112 in four, on the Garden's chords", () => {
    const garden = resolveScore('garden');
    expect(FINALE_SCORE.tonic).toBe('G');
    expect(FINALE_SCORE.mode).toBe('major');
    expect(FINALE_SCORE.bpm).toBe(112);
    expect(FINALE_SCORE.stepsPerBar).toBeUndefined();
    expect(FINALE_SCORE.chords).toEqual(garden.chords);
    expect(FINALE_SCORE.suspendUntilFull).toBeUndefined();
  });

  it("has the frog sing Granny's theme whole, and the loudest pitched seat is the frog", () => {
    const lead = FINALE_SCORE.seats.find((s) => s.id === 'garden');
    expect(lead?.instrument).toBe('flute_sus');
    expect(lead?.bars).toEqual(GRANNY_THEME);
    const loudest = Math.max(...FINALE_SCORE.seats.filter((s) => s.floor > 0).map((s) => s.level));
    expect(lead?.level).toBe(loudest);
  });

  it('gives the first four a tune, a chord with a beat, a bass and the tune an octave up', () => {
    const first = FINALE_SCORE.lineup
      .slice(0, 4)
      .map((id) => FINALE_SCORE.seats.find((s) => s.id === id));
    expect(first.map((s) => s?.instrument)).toEqual([
      'flute_sus',
      'tenor_sus',
      'jazz_guitar',
      'syn_musicbox',
    ]);
    expect(first[1]?.with?.length).toBeGreaterThan(0);
    expect(first[3]?.bars).toEqual(GRANNY_THEME);
  });

  it('has a Splash Frenzy and a finale no world plays', () => {
    const sig = (lines: readonly { instrument: string; bars: readonly string[] }[]): string =>
      lines.map((l) => `${l.instrument}:${l.bars.join('|')}`).join(' / ');
    for (const score of SCORES) {
      expect(sig(FINALE_SCORE.frenzy)).not.toBe(sig(score.frenzy));
      expect(sig(FINALE_SCORE.finale)).not.toBe(sig(score.finale));
    }
  });

  it('opens its filter as the band fills and has a room and a palette of its own', () => {
    expect(FINALE_SCORE.fx?.fullness).toBeDefined();
    expect(FINALE_SCORE.room).toBeDefined();
    expect(FINALE_SCORE.palette).toBeDefined();
  });
});
