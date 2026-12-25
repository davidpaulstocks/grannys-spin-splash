/**
 * The feel pass's notes, played by the place's own band (its palette's instruments: recorded or the
 * band's synth, nothing downloaded): a pop's soft pluck climbing the key's pentatonic scale with the
 * chain, the home chord rolled at the end of a full blast, the rising run into the band's home chord at
 * the boss's last hit, and a combo step's chime run. Silent before sound may start; the pop notes are
 * kept to a few at a time (`VoiceGate`), so a blast's ten pops make a run, never a clump.
 */

import { audioOrchestra } from '../../../audio/AudioOrchestra';
import { resolvePalette } from '../../../audio/orchestra/palette';
import type { Live } from '../../../audio/orchestra/OrchestraCore';
import type { PaletteRole, Score } from '../../../audio/orchestra/score.types';
import { BLAST_CHORD, COMBO_LOOK, FEEL_ON, FINISH_BLOW, POP_SONG } from './feel.data';
import { VoiceGate, homeRun, pentaScale, popGain, popMidi } from './feelRules';

const gate = new VoiceGate();
let scaleFor: Score | null = null;
let scale: number[] = [];
const ROLL_NOTES = 4;
const STINGER_NOTES = 5;

const nowMs = (): number => (typeof performance === 'undefined' ? Date.now() : performance.now());

function scaleOf(score: Score): number[] {
  if (scoreChanged(score)) {
    scaleFor = score;
    scale = pentaScale(score.tonic, score.mode, POP_SONG.climb, POP_SONG.floor);
  }
  return scale;
}

const scoreChanged = (score: Score): boolean => scaleFor !== score || scale.length === 0;

/** Plays MIDI note `midi` on role `role` of the live band's palette (moved by the palette's octave shift). */
function play(
  live: Live,
  role: PaletteRole,
  step: number,
  time: number,
  midi: number,
  gain: number,
): void {
  const palette = resolvePalette(live.conductor.score);
  live.conductor.stinger(live.ctx, live.graph, palette.instruments[role], step, time, {
    gain,
    midi: midi + palette.shift(role),
  });
}

/** The live band's home chord climbing from `floor`, `n` notes. */
const runOf = (live: Live, n: number, floor: number): number[] =>
  homeRun(live.conductor.score.tonic, live.conductor.score.mode, n, floor);

/** A creature popped while the combo is `chain` long: its note, unless too many are ringing. */
export function popNote(chain: number): void {
  if (!FEEL_ON || !gate.take(nowMs())) return;
  audioOrchestra.cue((live, at) => {
    const midi = popMidi(scaleOf(live.conductor.score), chain);
    play(live, POP_SONG.role, at.step, at.earliest, midi, popGain(chain));
  });
}

/** A full blast has gone: the band's home chord, rolled up from the root. */
export function blastChord(): void {
  if (!FEEL_ON) return;
  audioOrchestra.cue((live, at) => {
    runOf(live, ROLL_NOTES, BLAST_CHORD.floor).forEach((m, i) =>
      play(live, 'pluck', at.step, at.earliest + i * BLAST_CHORD.rollS, m, BLAST_CHORD.gain),
    );
  });
}

/** The boss's last hit: a run rising on the band's lead into the home chord the band lands after its breath. */
export function finishStinger(): void {
  if (!FEEL_ON) return;
  audioOrchestra.ringCue((live, at) => {
    runOf(live, STINGER_NOTES, FINISH_BLOW.stingerFloor).forEach((m, i) =>
      play(
        live,
        'lead',
        at.step,
        at.earliest + i * FINISH_BLOW.stingerGapS,
        m,
        FINISH_BLOW.stingerGain * (0.75 + 0.06 * i),
      ),
    );
  });
}

/** A combo step: `notes` of the band's chime climbing the home chord, at `gain`. */
export function comboRun(notes: number, gain: number): void {
  if (!FEEL_ON || notes <= 0) return;
  audioOrchestra.cue((live, at) => {
    runOf(live, notes, COMBO_LOOK.runFloor).forEach((m, i) =>
      play(live, 'chime', at.step, at.earliest + i * COMBO_LOOK.runGapS, m, gain),
    );
  });
}
