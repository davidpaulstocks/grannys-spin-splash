/**
 * The hits' sound as `CarnivalAudio` calls it, one line each: a splash's layers played, the band stepping back
 * under a kill, the creature's own small cry on one, and a boss's last blow. With the switch off
 * (`audio/hits/hitSound.flag.ts`) each does exactly what was done before.
 */

import { audioBus } from '../../../audio/AudioBus';
import { duckBandUnder } from '../../../audio/duck/bandDuck';
import { DUCKS } from '../../../audio/duck/duckRules';
import { vocalFor } from '../../../audio/garden/ambience/ambienceRules';
import { playVocal } from '../../../audio/garden/ambience/voices';
import type { HitRoute } from '../../../audio/garden/gardenSound';
import { creatureVoiceOf } from '../../../audio/garden/gardenRules';
import { playCreature } from '../../../audio/garden/gardenVoices';
import { hitSoundOn } from '../../../audio/hits/hitSound.flag';
import type { HitVoicePlayer } from '../../../audio/hits/HitVoicePlayer';
import type { HitAsk } from './hitPlan';
import type { HitMaterial } from './hitPlan.data';
import { layersFor } from './smackPlan';
import { CRY } from './smackPlan.data';

/** Materials that are never a kill of a creature: only the weak point of these makes the band step back. */
const NO_DUCK: readonly HitMaterial[] = ['shield', 'boss-body', 'boss-muted'];

/** Whether a hit makes the band step back: a kill, or a boss's weak point. */
export function ducksBand(ask: Pick<HitAsk, 'material' | 'final'>): boolean {
  return ask.material === 'boss-weak' || (ask.final && !NO_DUCK.includes(ask.material));
}

/** Plays a splash now; false when it was not heard. */
export function landHit(
  player: HitVoicePlayer,
  ask: HitAsk,
  pan: number,
  route: HitRoute | null,
): boolean {
  const played = player.play(layersFor(ask), pan, route ?? undefined);
  if (played && hitSoundOn() && ducksBand(ask)) duckBandUnder(DUCKS.kill);
  return played;
}

/** Whether a boss's hit is voiced as one that finishes him (before, every one was). */
export function bossFeelFinal(hp: number): boolean {
  return !hitSoundOn() || hp <= 0;
}

/** The boss's last blow: what is left of the band steps right back under it. */
export function lastBlow(): void {
  if (hitSoundOn()) duckBandUnder(DUCKS.last);
}

let lastCryS = Number.NEGATIVE_INFINITY;
let cryCtx: BaseAudioContext | null = null;

/** A finished creature's own small voice, in every world; false when the caller should do as it did before. */
export function creatureCry(id: string, final: boolean): boolean {
  if (!hitSoundOn() || !final) return false;
  const ctx = audioBus.context;
  const bus = audioBus.bus(CRY.bus);
  if (!audioBus.ready || !ctx || !bus || ctx.state !== 'running') return false;
  if (cryCtx !== ctx) {
    cryCtx = ctx;
    lastCryS = Number.NEGATIVE_INFINITY;
    bus.gain.value = CRY.level;
  }
  const now = ctx.currentTime;
  if (now - lastCryS < CRY.minGapS) return true;
  lastCryS = now;
  playCry(ctx, bus, now + CRY.delayS, id);
  return true;
}

/** The cry itself, on any context: the creature's own pop if it has one, else its small voice. */
export function playCry(ctx: BaseAudioContext, dest: AudioNode, at: number, id: string): void {
  const own = creatureVoiceOf(id);
  if (own) return playCreature(ctx, dest, at, own);
  const v = vocalFor(id);
  playVocal(ctx, dest, at, v.kind, v.pitch);
}
