/**
 * The sound of one note of the player's tune: the place's lead instrument carries it (held for its written
 * length when it is a held instrument), the splash's own voice doubles it for its attack (a harp for soft
 * things, a xylophone for hard ones, a bell for treasure, a drum under heavy ones), and the top of a run rings
 * the band's ting. On the clear channel, so the band's own level and its going under water never hide it.
 * Takes the conductor, the context and the graph, so it plays in the game and in an offline render alike.
 */

import type { Conductor } from '../../../audio/orchestra/Conductor';
import { CLEAR_CHANNEL, CLEAR_ROUTE } from '../../../audio/orchestra/conductorTuning';
import type { OrchestraGraph } from '../../../audio/orchestra/OrchestraGraph';
import { resolvePalette, ROLE_RANGES } from '../../../audio/orchestra/palette';
import type { InstrumentId, PaletteRole } from '../../../audio/orchestra/score.types';
import { THEME } from './build.data';
import { VOICES, type VoiceId } from './music.data';
import { sizeShift } from './musicRules';

const OCTAVE = 12;

/** The place's lead, as the tune needs it. */
export interface LeadVoice {
  readonly instrument: InstrumentId;
  readonly sustain: boolean;
}

/** One note of the tune to sound. */
export interface ThemeNote {
  readonly midi: number;
  readonly step: number;
  readonly time: number;
  /** How long a held lead holds it, s. */
  readonly hold: number;
  readonly voice: VoiceId;
  /** The top of a run. */
  readonly top: boolean;
  /** The thing's size, px: the double sits an octave lower for a big one. */
  readonly size: number;
  /** 0 to 1: a quieter note. */
  readonly level?: number;
}

/** `midi`'s pitch class in `role`'s range: an octave above the note when that fits under the top, an octave below for a big thing. */
export function doubleMidi(midi: number, role: PaletteRole, size = 0): number {
  const range = ROLE_RANGES[role] ?? { low: 48, high: 96 };
  const high = Math.min(range.high, THEME.doubleTop);
  const shift = sizeShift(size);
  let m = shift < 0 ? midi - OCTAVE : midi + OCTAVE <= high ? midi + OCTAVE : midi;
  while (m > high) m -= OCTAVE;
  while (m < range.low) m += OCTAVE;
  return m;
}

/** Sounds one note of the tune. */
export function playThemeNote(
  conductor: Conductor,
  ctx: BaseAudioContext,
  graph: OrchestraGraph,
  lead: LeadVoice | null,
  n: ThemeNote,
): void {
  graph.channel(CLEAR_CHANNEL, 0, 1, 0, CLEAR_ROUTE);
  const palette = resolvePalette(conductor.score);
  const level = n.level ?? 1;
  const at = (instrument: InstrumentId, midi: number, gain: number, hold?: number): void =>
    conductor.stinger(ctx, graph, instrument, n.step, n.time, {
      midi,
      gain,
      channel: CLEAR_CHANNEL,
      ...(hold === undefined ? {} : { holdSeconds: hold }),
    });
  const gain = THEME.gain * level;
  if (lead) {
    if (lead.sustain) at(lead.instrument, n.midi, gain, n.hold);
    else at(lead.instrument, n.midi, gain * THEME.struckLift);
  }
  const spec = VOICES[n.voice];
  const double = gain * THEME.doubleShare * (lead ? 1 : 1.6);
  if (spec.role === 'thump') {
    at(
      palette.instruments.boom,
      doubleMidi(n.midi, 'boom', n.size) + palette.shift('boom'),
      double,
    );
    at(palette.instruments.thump, 0, double * 0.8);
  } else {
    const role: PaletteRole = spec.role;
    at(palette.instruments[role], doubleMidi(n.midi, role, n.size) + palette.shift(role), double);
  }
  if (n.top || n.voice === 'treasure')
    at(palette.instruments.ting, 0, THEME.topTing * level * (n.top ? 1 : 0.7));
}
