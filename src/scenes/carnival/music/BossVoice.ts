/**
 * The boss's drums from the music's side: his body is the bass drum, his weak point the timpani (climbing
 * the chord as his health falls, a crash every fourth hit), a hit while he cannot be hurt a dull knock; at
 * most one of each an eighth (a weak point a beat, a crash a bar), and a roll under his last tenth.
 */

import { BOSS_VOICE } from './music.data';
import type { NoteLog } from './NoteLog';
import type { OrchestraPort } from './orchestraPort';
import { playBossHit, playBossRoll } from './splatPlay';

export class BossVoice {
  private readonly _gate = new Map<string, number>();
  private _weakHits = 0;
  private _lastRollMs = Number.NEGATIVE_INFINITY;

  constructor(
    private readonly _port: OrchestraPort,
    private readonly _log: NoteLog,
  ) {}

  /** A new world: nothing hit yet. */
  reset(): void {
    this._gate.clear();
    this._weakHits = 0;
  }

  /** A hit of `kind` while he has `healthShare` of his health. */
  hit(kind: 'body' | 'weak' | 'muted', healthShare: number): void {
    this._port.cue((live, at) => {
      const { conductor, ctx, graph } = live;
      const beat = conductor.metre.stepsPerBeat;
      const index = Math.floor(
        at.step / (kind === 'weak' ? beat : Math.max(1, Math.round(beat / 2))),
      );
      if (this._gate.get(kind) === index) return;
      this._gate.set(kind, index);
      let crash = false;
      if (kind === 'weak') {
        this._weakHits++;
        const bar = Math.floor(at.step / conductor.metre.stepsPerBar);
        crash =
          this._weakHits % BOSS_VOICE.weak.crashEvery === 0 && this._gate.get('crash') !== bar;
        if (crash) this._gate.set('crash', bar);
      }
      const tones = BOSS_VOICE.tones;
      const tone =
        tones[Math.min(tones.length - 1, Math.floor((1 - healthShare) * tones.length))] ?? 0;
      playBossHit(conductor, ctx, graph, { step: at.step, time: at.time }, { kind, tone, crash });
      this._log.record(`boss-${kind}`, tone);
    });
  }

  /** The roll under his last tenth, at most once a bar. */
  roll(nowMs: number): void {
    this._port.cue((live, at) => {
      const bar = live.conductor.metre.stepsPerBar * live.conductor.stepSeconds * 1000;
      if (nowMs - this._lastRollMs < bar) return;
      this._lastRollMs = nowMs;
      playBossRoll(live.conductor, live.ctx, live.graph, at);
      this._log.record('roll', 0);
    });
  }
}
