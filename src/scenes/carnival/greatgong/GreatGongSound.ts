/** The Great Gong's sound in the game: its warning, hum, strike and sad miss, through the shared audio bus (so mute and the ads' fade cover it). */

import { audioBus } from '../../../audio/AudioBus';
import { buildHum, buildMiss, buildStrike, buildWarn, type Hum } from './greatGongSynth';

const BUS = 'gong';
const HUM_EASE_MS = 500;

export class GreatGongSound {
  private _hum: Hum | null = null;

  private _env(): { ctx: AudioContext; dest: AudioNode } | null {
    if (!audioBus.ready) return null;
    const ctx = audioBus.context;
    const dest = audioBus.bus(BUS);
    return ctx && dest ? { ctx, dest } : null;
  }

  /** The echoing bong on the side the gong enters from (`pan` -1 left, 1 right). */
  warn(pan: number): void {
    const e = this._env();
    if (e) buildWarn(e.ctx, e.dest, e.ctx.currentTime + 0.02, pan);
  }

  /** The hum's level (0 to 1) and where it sits; it starts on the first call. */
  hum(level: number, pan: number): void {
    const e = this._env();
    if (!e) return;
    this._hum ??= buildHum(e.ctx, e.dest);
    this._hum.set(level, pan, HUM_EASE_MS);
  }

  /** Fades the hum away. */
  humStop(ms = 600): void {
    this._hum?.stop(ms);
    this._hum = null;
  }

  /** The great ringing blow. */
  strike(pan: number): void {
    const e = this._env();
    if (e) buildStrike(e.ctx, e.dest, e.ctx.currentTime + 0.01, 1, pan);
  }

  /** The low sad note of a gong that was missed. */
  miss(pan: number): void {
    const e = this._env();
    if (e) buildMiss(e.ctx, e.dest, e.ctx.currentTime + 0.01, pan);
  }
}
