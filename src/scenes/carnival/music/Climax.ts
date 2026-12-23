/**
 * The end of a world in music (docs/CARNIVAL_ORCHESTRA_STRATEGY.md 5.4): in the cage the band is muffled
 * and a heartbeat quickens on the beat while the caged singer pleads the tune a note at a time (a crack
 * of the bars is the next note); when it bursts, the fanfare and the world's own written Splash Frenzy
 * with the singer carrying the tune home onto the closing chord; then, as the singer joins the collection,
 * a roll-call of everyone freed so far. A knock-out's three falling notes are the singer's too.
 */

import { OPEN } from '../../../audio/orchestra/duress';
import type { Live } from '../../../audio/orchestra/OrchestraCore';
import { metreOf } from '../../../audio/orchestra/metre';
import { resolveScore } from '../../../audio/scores';
import { cadenceStep, heartGrid, homecoming, themeNote } from './climaxRules';
import {
  playHeartbeat,
  playHomecoming,
  playKnockOut,
  playOuch,
  playRollCall,
  playSingerNote,
  singerMidi,
} from './climaxPlay';
import { CLIMAX } from './music.data';
import type { NoteLog } from './NoteLog';
import type { OrchestraPort } from './orchestraPort';
import { singerVoice, type SingerVoice } from './singers';

/** How fast the hush lets go at the burst, so the fanfare lands bright, seconds. */
const BURST_OPEN_S = 0.04;

export class Climax {
  private _voice: SingerVoice | null = null;
  private _stepsPerBeat = 4;
  private _stepsPerBar = 16;
  private _urgency = 0;
  private _lastHeart = -1;
  private _lastPlea = -1;
  private _note = 0;
  private _burst = false;
  /** Told how long until the closing chord lands, ms (the seam's theme follows it). */
  onCadence: ((msUntilChord: number) => void) | null = null;

  constructor(
    private readonly _port: OrchestraPort,
    private readonly _log: NoteLog,
  ) {}

  /** A world opens: its singer, its metre, nothing played yet. */
  start(worldId: string): void {
    const score = resolveScore(worldId);
    const metre = metreOf(score, score.bpm);
    this._voice = singerVoice(worldId);
    this._stepsPerBeat = metre.stepsPerBeat;
    this._stepsPerBar = metre.stepsPerBar;
    this._urgency = 0;
    this._lastHeart = this._lastPlea = -1;
    this._note = 0;
    this._burst = false;
  }

  /** The cage's urgency, 0 calm to 1 racing (its fill, or how far its ring has run); true when the band plays the heartbeat. */
  cage(urgency: number): boolean {
    this._urgency = urgency;
    return this._port.cue(() => undefined);
  }

  /** Per frame while the cage hushes the band: the heartbeat on its grid, the singer's plea once a bar. */
  frame(hushed: boolean): void {
    if (!hushed || this._burst) return;
    this._port.cue(
      (live, at) => {
        if (at.step <= this._lastHeart) return;
        this._lastHeart = at.step;
        playHeartbeat(live.conductor, live.ctx, live.graph, at);
        this._log.record('heart', heartGrid(this._urgency, this._stepsPerBeat));
      },
      heartGrid(this._urgency, this._stepsPerBeat),
    );
    this._port.cue((live, at) => {
      if (at.step <= this._lastPlea) return;
      const first = this._lastPlea < 0;
      this._lastPlea = at.step;
      // The hush's first bar belongs to the cracks.
      if (!first) this._sing(live, at, CLIMAX.plea, 'plea');
    }, this._stepsPerBar);
  }

  /** A crack of the bars (or a lock bursting off): the next note of the tune on the singer. False with no band. */
  crack(): boolean {
    return this._port.cue((live, at) => this._sing(live, at, CLIMAX.crack, 'crack'));
  }

  /**
   * The cage bursts: the hush lets go, the fanfare and the world's Splash Frenzy play, and the singer
   * carries the tune home onto the closing chord about `cadenceMs` from now, where the band's clock ends.
   * False with no band.
   */
  burst(cadenceMs: number): boolean {
    if (this._burst) return true;
    this._burst = this._port.cue((live, at) => {
      const { conductor, ctx, graph } = live;
      const m = conductor.metre;
      graph.duress.hold(OPEN, BURST_OPEN_S);
      this._port.onFrenzyStart();
      const cadence = cadenceStep(at.step, cadenceMs, conductor.stepSeconds, m.stepsPerBeat);
      const from = at.step + m.stepsPerBeat * CLIMAX.singer.leadBeats;
      const hold = CLIMAX.singer.holdBeats * m.stepsPerBeat;
      if (this._voice)
        playHomecoming(
          conductor,
          ctx,
          graph,
          this._voice,
          homecoming(m.stepsPerBar, from, cadence, hold),
          at.origin,
        );
      this._port.finishAt(cadence);
      this.onCadence?.((conductor.timeOfStep(cadence, at.origin) - ctx.currentTime) * 1000);
      this._log.record('burst', cadence - at.step);
    });
    return this._burst;
  }

  /** The roll-call over the ringing chord: the singers of `places`, in that order, a run up the home chord. False with no band seated. */
  rollCall(places: readonly string[]): boolean {
    const voices = places.map((p) => singerVoice(p)).filter((v): v is SingerVoice => v !== null);
    if (voices.length === 0) return false;
    return this._port.ringCue((live, at) => {
      playRollCall(live.conductor, live.ctx, live.graph, voices, at);
      this._log.record('rollcall', voices.length);
    });
  }

  /** A lost heart's "ouch": two falling notes on the band's knock. */
  ouch(): void {
    this._port.cue((live, at) => {
      playOuch(live.conductor, live.ctx, live.graph, at);
      this._log.record('ouch', 0);
    });
  }

  /** A knock-out: three falling notes on the caged singer's instrument. */
  knockOut(): void {
    const voice = this._voice;
    if (!voice) return;
    this._port.cue((live, at) => {
      playKnockOut(live.conductor, live.ctx, live.graph, voice, at);
      this._log.record('knockout', 0);
    }, this._stepsPerBeat);
  }

  /** The next note of the tune on the singer, at `at`, at `look`'s gain and length. */
  private _sing(
    live: Live,
    at: { step: number; time: number },
    look: { gain: number; holdBeats: number },
    what: string,
  ): void {
    const voice = this._voice;
    if (!voice) return;
    const note = themeNote(this._stepsPerBar, this._note++);
    playSingerNote(live.conductor, live.ctx, live.graph, voice, {
      midi: singerMidi(live.conductor, voice, note),
      at,
      gain: look.gain,
      holdSeconds: look.holdBeats * live.conductor.metre.beatSeconds,
    });
    this._log.record(what, note.degree);
  }
}
