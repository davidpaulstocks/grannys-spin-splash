/**
 * Master volume, mute, fade (CLAUDE.md §7.2). Owns the single shared
 * AudioContext + master GainNode everything else (SFX.ts, eventually
 * AudioOrchestra.ts) plays through — CLAUDE.md §3 rule 9/must-fix 6:
 * audio must mute within 100ms of `commercialBreak()`, so there has to
 * be exactly one master gain every sound routes through, not one per
 * sound. `init()` must be called from a real user-gesture handler
 * (InputManager's 'first-input' is the natural one) — browsers block
 * AudioContext creation before that.
 */

import { ringerQuiet } from './ringer/ringer';

declare global {
  interface Window {
    webkitAudioContext?: typeof AudioContext;
  }
}

/** Normal playback volume — CLAUDE.md §9.2's prototype reference used the same 0.65. */
const BASE_VOLUME = 0.65;

export class AudioBus {
  private _ctx: AudioContext | null = null;
  private _master: GainNode | null = null;
  private _muted = false;
  /** The player's own mute (the pause card's toggle, session only): an ad's unmute must not undo it. */
  private _playerMuted = false;
  private readonly _buses = new Map<string, GainNode>();
  private readonly _trims = new Map<string, GainNode>();

  /** Creates the AudioContext + master gain. Safe to call more than once — only the first call does anything. */
  init(): void {
    if (this._ctx) return;
    try {
      const Ctx = window.AudioContext ?? window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const master = ctx.createGain();
      master.gain.value = BASE_VOLUME;
      master.connect(ctx.destination);
      this._ctx = ctx;
      this._master = master;
    } catch {
      // Web Audio unavailable, or the device would not start ("Failed to start the audio device"):
      // `ready` stays false, every sound call no-ops, and the next gesture's init() tries again.
    }
  }

  /** False until `init()` has succeeded, or while muted — SFX/AudioOrchestra check this before doing any work. */
  get ready(): boolean {
    return !!this._ctx && !!this._master && !this._muted;
  }

  get context(): AudioContext | null {
    return this._ctx;
  }

  get master(): GainNode | null {
    return this._master;
  }

  /** Browsers start a fresh AudioContext 'suspended' — resume it on the same user gesture that unlocks audio. */
  resume(): void {
    const ctx = this._ctx;
    if (!ctx) return;
    // 'interrupted' is Safari's state after a call or a lock; it too is resumed from a gesture.
    const state = ctx.state as AudioContextState | 'interrupted';
    if (state === 'running' || state === 'closed') return;
    try {
      // A refused resume (an interrupted context, a device that will not start) is tried again on the next gesture.
      ctx.resume().catch(() => undefined);
    } catch {
      // Same: the next press asks again.
    }
  }

  /**
   * A named sub-bus: a gain node in front of the master gain, so a source can be raised and lowered on
   * its own while the master's mute and ad fades still cover it. Null until `init()` has run.
   */
  bus(name: string): GainNode | null {
    if (!this._ctx || !this._master) return null;
    let node = this._buses.get(name);
    if (!node) {
      node = this._ctx.createGain();
      node.connect(this._master);
      this._buses.set(name, node);
    }
    return node;
  }

  /** A second gain behind the sub-bus `name` (made on first use), for a short duck that multiplies with the bus's own level. */
  trimAfter(name: string): GainNode | null {
    const made = this._trims.get(name);
    if (made) return made;
    const bus = this.bus(name);
    if (!bus || !this._ctx || !this._master) return null;
    const trim = this._ctx.createGain();
    trim.connect(this._master);
    bus.disconnect();
    bus.connect(trim);
    this._trims.set(name, trim);
    return trim;
  }

  /** Moves a sub-bus to `level` (0 silent, 1 normal) with a time constant of a third of `ms`; at once when `ms` is 0. */
  setBusLevel(name: string, level: number, ms: number): void {
    const node = this.bus(name);
    if (!node || !this._ctx) return;
    node.gain.cancelScheduledValues(this._ctx.currentTime);
    if (ms <= 0) node.gain.value = level;
    else node.gain.setTargetAtTime(level, this._ctx.currentTime, ms / 1000 / 3);
  }

  mute(): void {
    this._muted = true;
    ringerQuiet(true);
    if (this._master) this._master.gain.value = 0;
  }

  /** The player's mute is on. */
  get playerMuted(): boolean {
    return this._playerMuted;
  }

  /** Turns the player's own mute on or off (the pause card); off unmutes. */
  setPlayerMute(on: boolean): void {
    this._playerMuted = on;
    if (on) this.mute();
    else this.unmute();
  }

  unmute(): void {
    if (this._playerMuted) return;
    this._muted = false;
    ringerQuiet(false);
    if (this._master) this._master.gain.value = BASE_VOLUME;
  }

  /** Linear fade to silent over `durationMs` — call before a commercial/rewarded break (CLAUDE.md §3 must-fix 6: within 100ms). */
  fadeOut(durationMs: number): void {
    ringerQuiet(true);
    if (!this._ctx || !this._master) return;
    const t = this._ctx.currentTime;
    this._master.gain.setValueAtTime(this._master.gain.value, t);
    this._master.gain.linearRampToValueAtTime(0, t + durationMs / 1000);
  }

  /** Linear fade back to normal volume over `durationMs` — call after an ad break resolves. A fade-out still under way is dropped (a break that showed no ad must not dip to silence on its way back). */
  fadeIn(durationMs: number): void {
    if (!this._ctx || !this._master || this._muted) return;
    ringerQuiet(false);
    const t = this._ctx.currentTime;
    this._master.gain.cancelScheduledValues(t);
    this._master.gain.setValueAtTime(this._master.gain.value, t);
    this._master.gain.linearRampToValueAtTime(BASE_VOLUME, t + durationMs / 1000);
  }
}

/** Shared instance — every sound in the game plays through this one bus. */
export const audioBus = new AudioBus();

/** How fast the fade must be to satisfy CLAUDE.md §3 must-fix 6 ("audio mutes within 100ms of commercialBreak()"). */
const AD_FADE_OUT_MS = 100;
const AD_FADE_IN_MS = 300;

/**
 * The `AdHooks` every `adManager.play*()` call site should pass — one
 * definition instead of re-typing the same fade calls at each of the
 * three call sites (SplashScene's commercial break, ResultsScene's
 * double-score reward, GameScene's mid-run refill reward).
 */
export const AD_MUTE_HOOKS = {
  onAdStart: () => audioBus.fadeOut(AD_FADE_OUT_MS),
  onAdEnd: () => audioBus.fadeIn(AD_FADE_IN_MS),
};
