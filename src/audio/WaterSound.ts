/**
 * The sound of the water itself — the "ASMR" half of the game's pitch, which
 * until now had no sound at all beyond a synthesised blip per hit.
 *
 * Four layers, all shaped noise and sine so they cost no download:
 *  - **Spray**: a continuous hiss while the cannon is firing. Each blaster has
 *    its own voice (`blasterVoices/`: bubbles pop, slime glugs, ice tinkles,
 *    lightning crackles...); the plain jet breathes slightly so it reads as a
 *    live jet rather than a held tone.
 *  - **Blast**: the tap's one-shot, in the same character as the spray.
 *  - **Splash**: a short soft burst each time water lands, at a slightly
 *    different colour every time.
 *  - **Droplet**: the rising "plip" of a drop, every few splashes.
 *
 * On top of these, `impact` gives a splash the sound of what it hits (a struck
 * resonance tuned to the chord), and `asmr/SpinnerHum.ts` makes the spinners
 * being hit sing.
 *
 * Everything here sits well under the orchestra. It is texture to be felt,
 * not a layer to compete with the music.
 */

import type { ProjectileStyle } from '../entities/gun/gun.types';
import { audioBus } from './AudioBus';
import { audioOrchestra } from './AudioOrchestra';
import { MATERIAL_TUNING } from './asmr/asmr.data';
import { fallbackPitches, nearestChordTone } from './asmr/chordTones';
import { ImpactPlayer } from './asmr/ImpactPlayer';
import type { Material } from './asmr/materials';
import { spinnerHum } from './asmr/SpinnerHum';
import { playBlast } from './blasterVoices/BlastShot';
import { makeNoiseSet, NOISE_SECONDS, type NoiseSet } from './blasterVoices/noise';
import { buildSpray, type SprayChain } from './blasterVoices/SprayVoice';
import { familyOf } from './blasterVoices/voiceFamilies';
import { BLAST_BASE_LEVEL, SPRAY_BASE_LEVEL, VOICES } from './blasterVoices/voices.data';
import type { VoiceFamilyId } from './blasterVoices/voices.types';
import { stopSafely } from './safeTime';

const SPRAY_ATTACK_SECONDS = 0.04;
const SPRAY_RELEASE_SECONDS = 0.12;
/** A spray chain that has been swapped out keeps sounding this long (ms) while it fades. */
const SECONDS_PER_MINUTE = 60;
const SWAP_FADE_MS = 400;
/** A tap's blast sits this loud against the plain blast at full strength. */
const BLAST_STRENGTH = 1;

const SPLASH_MIN_INTERVAL_MS = 70;
const SPLASH_LEVEL = 0.09;
const SPLASH_SECONDS = 0.09;
const SPLASH_MIN_HZ = 900;
const SPLASH_RANGE_HZ = 1400;

/** One splash in this many also gets a droplet. */
const DROPLET_EVERY = 3;
const DROPLET_LEVEL = 0.045;
const DROPLET_SECONDS = 0.07;
const DROPLET_MIN_HZ = 700;
const DROPLET_RANGE_HZ = 700;
const DROPLET_RISE = 1.9;

export class WaterSound {
  private _ctx: AudioContext | null = null;
  private _noises: NoiseSet | null = null;
  private _spray: SprayChain | null = null;
  private _sprayFamily: VoiceFamilyId | null = null;
  /** The family the equipped blaster sounds like (the plain jet until a blaster is named). */
  private _family: VoiceFamilyId = 'water';
  private _firing = false;
  private _pressure = 0;
  private _lastSplashAt = -Infinity;
  private _splashCount = 0;
  private readonly _impacts = new ImpactPlayer();

  /** The blaster in her hands changes which voice the spray and the blast have. Safe to call every frame. */
  setBlaster(style: ProjectileStyle): void {
    const family = familyOf(style);
    if (family === this._family) return;
    this._family = family;
    if (this._ctx) this._swapSpray(this._ctx);
  }

  /** The jet's pressure, 0 to 1: the hiss rises in pitch and the level swells a little. Safe to call every frame. */
  setPressure(pressure: number): void {
    const p = Math.round(Math.max(0, Math.min(1, pressure)) * 20) / 20;
    if (p === this._pressure) return;
    this._pressure = p;
    this._spray?.setTone(p);
  }

  /** Turns the spray on or off. Safe to call every frame; only a change does any work. */
  setFiring(firing: boolean): void {
    // Every caller that turns the water off (pause, the whistle, leaving) also silences the hums.
    if (!firing) spinnerHum.releaseAll();
    if (firing === this._firing) return;
    this._firing = firing;
    const ctx = this._ensure();
    if (!ctx || !this._spray) return;
    this._rampSpray(this._spray, ctx, firing);
  }

  /**
   * A tap has landed: the blaster's one-shot, in its own character. `pan` is -1 (left) to 1
   * (right); `strength` 0..1 scales it. Silent unless audio is on.
   */
  blast(pan: number, strength = BLAST_STRENGTH): void {
    const ctx = this._ensure();
    const master = audioBus.master;
    if (!ctx || !master || !this._noises || !audioBus.ready) return;
    const spec = VOICES[this._family].blast;
    const peak = BLAST_BASE_LEVEL * spec.level * Math.max(0, Math.min(1, strength));
    playBlast(ctx, master, this._noises, spec, pan, peak, ctx.currentTime);
  }

  /** Water has landed. `pan` is −1 (left) to 1 (right), so splashes come from where they happen. */
  splash(pan: number): void {
    const now = performance.now();
    if (now - this._lastSplashAt < SPLASH_MIN_INTERVAL_MS) return;
    this._lastSplashAt = now;
    const ctx = this._ensure();
    const master = audioBus.master;
    if (!ctx || !master || !this._noises || !audioBus.ready) return;

    const panner = ctx.createStereoPanner();
    panner.pan.value = Math.max(-1, Math.min(1, pan));
    panner.connect(master);
    const t = ctx.currentTime;

    const burst = ctx.createBufferSource();
    burst.buffer = this._noises.white;
    const colour = ctx.createBiquadFilter();
    colour.type = 'bandpass';
    colour.frequency.value = SPLASH_MIN_HZ + Math.random() * SPLASH_RANGE_HZ;
    colour.Q.value = 1.2;
    const envelope = ctx.createGain();
    envelope.gain.setValueAtTime(0.0001, t);
    envelope.gain.linearRampToValueAtTime(SPLASH_LEVEL, t + 0.006);
    envelope.gain.exponentialRampToValueAtTime(0.0001, t + SPLASH_SECONDS);
    burst.connect(colour);
    colour.connect(envelope);
    envelope.connect(panner);
    burst.start(t, Math.random() * (NOISE_SECONDS - SPLASH_SECONDS - 0.05));
    stopSafely(burst, t, t + SPLASH_SECONDS + 0.02);

    this._splashCount++;
    if (this._splashCount % DROPLET_EVERY !== 0) return;
    const drop = ctx.createOscillator();
    const hz = DROPLET_MIN_HZ + Math.random() * DROPLET_RANGE_HZ;
    drop.frequency.setValueAtTime(hz, t);
    drop.frequency.exponentialRampToValueAtTime(hz * DROPLET_RISE, t + DROPLET_SECONDS);
    const dropEnvelope = ctx.createGain();
    dropEnvelope.gain.setValueAtTime(0.0001, t);
    dropEnvelope.gain.linearRampToValueAtTime(DROPLET_LEVEL, t + 0.004);
    dropEnvelope.gain.exponentialRampToValueAtTime(0.0001, t + DROPLET_SECONDS);
    drop.connect(dropEnvelope);
    dropEnvelope.connect(panner);
    drop.start(t);
    stopSafely(drop, t, t + DROPLET_SECONDS + 0.02);
  }

  /**
   * Water has landed on something made of `material`: a short struck
   * resonance tuned to the nearest tone of the chord sounding now, at
   * `strength` 0..1. Throttled per material and capped in voices; silent
   * unless the audio context is running.
   */
  impact(material: Material, pan: number, strength: number): void {
    const ctx = this._ensure();
    const master = audioBus.master;
    if (!ctx || !master || !audioBus.ready || ctx.state !== 'running') return;
    const pitches = audioOrchestra.currentChordPitches();
    const midi = nearestChordTone(
      pitches.length > 0 ? pitches : fallbackPitches(),
      MATERIAL_TUNING[material].homeMidi,
    );
    this._impacts.play(ctx, master, material, pan, strength, midi, performance.now());
  }

  /** Builds the noise and the spray chain now if the sound system is up, so the first shot does not pay for them. */
  prime(): void {
    this._ensure();
  }

  /** Builds the always-running spray chain on first use (needs the AudioContext, so not at construction). */
  private _ensure(): AudioContext | null {
    const ctx = audioBus.context;
    const master = audioBus.master;
    if (!ctx || !master) return null;
    if (ctx === this._ctx) return ctx;
    this._ctx = ctx;

    this._noises = makeNoiseSet(ctx);
    this._swapSpray(ctx);
    return ctx;
  }

  /** Raises or lowers a spray chain to the family's level, with the usual attack and release. */
  private _rampSpray(chain: SprayChain, ctx: AudioContext, firing: boolean): void {
    const level = SPRAY_BASE_LEVEL * VOICES[this._sprayFamily ?? this._family].spray.level;
    chain.output.gain.setTargetAtTime(
      firing ? level : 0,
      ctx.currentTime,
      (firing ? SPRAY_ATTACK_SECONDS : SPRAY_RELEASE_SECONDS) / 3,
    );
  }

  /** Builds the spray of the current family, fading the old one out; no-op when it is already the one sounding. */
  private _swapSpray(ctx: AudioContext): void {
    const master = audioBus.master;
    if (!master || !this._noises || this._sprayFamily === this._family) return;
    const old = this._spray;
    if (old) {
      old.output.gain.setTargetAtTime(0, ctx.currentTime, SPRAY_RELEASE_SECONDS / 3);
      setTimeout(() => old.stop(), SWAP_FADE_MS);
    }
    const beat = this._beat(ctx);
    this._spray = buildSpray(ctx, master, this._noises, VOICES[this._family].spray, beat);
    this._sprayFamily = this._family;
    this._spray.setTone(this._pressure);
    if (this._firing) this._rampSpray(this._spray, ctx, true);
  }

  /** The band's beat, so a spray that ticks can tick in time. */
  private _beat(ctx: AudioContext): { bpm: number; nextBeatAt: number } {
    const bpm = audioOrchestra.activeScore().bpm;
    const beatSeconds = SECONDS_PER_MINUTE / bpm;
    return {
      bpm,
      nextBeatAt: ctx.currentTime + (1 - audioOrchestra.beatPhase()) * beatSeconds,
    };
  }
}

/** Shared instance — one cannon, one sound of water. */
export const waterSound = new WaterSound();
