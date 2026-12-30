/**
 * The Garden's extra sound, as one facade the game calls with one-line hooks (docs/GARDEN_SOUND_2026-12-29.md):
 * the ambience bed, a whoosh for each throw, depth-aware impacts (a far bomb is softer, duller and wetter,
 * the back line's splash a thump), each creature's own pop, and the limiter and voice budget the big
 * moments' synth passes through. Does nothing outside the Garden, with the kill switch off
 * (`GARDEN_SOUND_ON`, `?sound=0`), before sound may start, or while muted.
 */

import { LOW_POWER } from '../../config';
import { pageSearch, TEST_LINKS_ENABLED } from '../../systems/testSave';
import { RELEASE } from '../../scenes/carnival/onebomb/onebomb.weight.data';
import { oneBombNow } from '../../scenes/carnival/onebomb/onebombRules';
import { thumpFor, whooshPitch } from '../../scenes/carnival/onebomb/weightRules';
import { audioBus } from '../AudioBus';
import { hitSoundOn } from '../hits/hitSound.flag';
import { HIT_BUS } from '../hits/hitVoices.data';
import { AmbienceBed } from './AmbienceBed';
import {
  BUS_LEVEL,
  DEPTH_MIX,
  GARDEN_BUS,
  GARDEN_SOUND_ON,
  GARDEN_SOUND_PLACE,
  LIMITER,
  MOMENT_DUCK_MS,
  FENCE_THUMP,
  VOICE_CAP,
  VOICE_CAP_LOW_POWER,
} from './garden.data';
import {
  cricketShare,
  creatureVoiceOf,
  depthMix,
  LandingQueue,
  soundSwitchedOff,
  VoiceBudget,
  whooshFor,
  type ArcBand,
} from './gardenRules';
import { makeTail, playCreature, playPlop, playThump, playWhoosh } from './gardenVoices';
import { AmbienceExtras } from './ambience/AmbienceExtras';
import { CHAIN, GARDENAUDIO_ON } from './ambience/ambience.data';
import {
  bandFade,
  chainPipHz,
  gardenAudioSwitchedOff,
  layerOn,
  vocalFor,
} from './ambience/ambienceRules';
import { playBoom, playFlourish, playPip, playVocal } from './ambience/voices';

const AMBIENCE_TICK_MS = 4000;
const AMBIENCE_AHEAD_S = 10;

/** Where a hit is sent: through the far chain (`dest`), at `level`; `done` plays its extras. */
export interface HitRoute {
  readonly dest: AudioNode;
  readonly level: number;
  readonly done: () => void;
}

interface Graph {
  readonly ctx: AudioContext;
  /** One-shots enter here: a limiter in front of the garden bus. */
  readonly oneShots: AudioNode;
  /** Far hits enter here (a low-pass whose cutoff is set per hit), and a send to the tail. */
  readonly farIn: BiquadFilterNode;
  readonly wet: GainNode;
}

class GardenSound {
  private _graph: Graph | null = null;
  private _bed: AmbienceBed | null = null;
  private _extras: AmbienceExtras | null = null;
  private _timer: ReturnType<typeof setInterval> | null = null;
  private _on = false;
  private _hits = 0;
  private readonly _landings = new LandingQueue();
  private readonly _budget = new VoiceBudget(LOW_POWER ? VOICE_CAP_LOW_POWER : VOICE_CAP);

  /** Whether the Garden's sound is wanted in `placeId` at all. */
  enabled(placeId: string): boolean {
    return (
      GARDEN_SOUND_ON &&
      GARDENAUDIO_ON &&
      placeId === GARDEN_SOUND_PLACE &&
      !soundSwitchedOff(pageSearch()) &&
      !gardenAudioSwitchedOff(pageSearch())
    );
  }

  get active(): boolean {
    return this._on;
  }

  /** The world opens: the bed fades in (it only sounds once the browser lets sound start, from the first press). */
  start(placeId: string): void {
    this.stop();
    if (!this.enabled(placeId)) return;
    this._on = true;
    this._hits = 0;
    this._budget.reset();
    this._landings.clear();
    const g = this._graphFor();
    if (!g) return;
    this._bed = new AmbienceBed(g.ctx, audioBus.bus(GARDEN_BUS) ?? g.oneShots);
    this._bed.fadeIn(g.ctx.currentTime);
    this._extras = new AmbienceExtras(g.ctx, this._bed.out, pageSearch());
    const tick = (): void => {
      this._bed?.scheduleUntil(g.ctx.currentTime + AMBIENCE_AHEAD_S);
      this._extras?.scheduleUntil(g.ctx.currentTime + AMBIENCE_AHEAD_S);
    };
    tick();
    this._timer = setInterval(tick, AMBIENCE_TICK_MS);
  }

  stop(): void {
    this._on = false;
    if (this._timer !== null) clearInterval(this._timer);
    this._timer = null;
    this._bed?.stop();
    this._bed = null;
    this._extras = null;
  }

  /** A bomb has been thrown: its whoosh, and where it will land. `flightS` is its flight; `power` the pull (null for a tap). */
  thrown(band: ArcBand, u: number, power: number | null, flightS: number): void {
    const g = this._ready();
    if (!g) return;
    const w = whooshFor(band, flightS, power);
    const one = oneBombNow() ? whooshPitch(power) : 1;
    const t = g.ctx.currentTime;
    this._landings.push(u, t + flightS);
    if (this._budget.admit(t, w.lenS, 1))
      playWhoosh(g.ctx, g.oneShots, t, { ...w, f0: w.f0 * one, f1: w.f1 * one });
    if (oneBombNow() && this._budget.admit(t, DEPTH_MIX.thump.lenS, 1))
      playThump(g.ctx, g.oneShots, t, RELEASE.knock, RELEASE.knockPitch);
  }

  /** A splash is about to play: how to route it by how deep it landed (null: leave it be). Counts it for the crickets. */
  route(): HitRoute | null {
    const g = this._ready();
    if (!g) return null;
    this._hits++;
    this._extras?.splash(g.ctx.currentTime);
    this._bed?.setCrickets(cricketShare(this._hits), g.ctx.currentTime);
    const u = this._landings.take(g.ctx.currentTime);
    if (u === null) return null;
    const mix = depthMix(u, hitSoundOn());
    if (!mix.far) return null;
    const t = g.ctx.currentTime;
    g.farIn.frequency.setValueAtTime(mix.lowpassHz, t);
    g.wet.gain.setValueAtTime(mix.wet, t);
    return {
      dest: g.farIn,
      level: mix.gain,
      done: () => {
        if (mix.thump && this._budget.admit(t, DEPTH_MIX.thump.lenS, 3))
          playThump(g.ctx, g.oneShots, t + 0.01);
      },
    };
  }

  /** A full pull slaps the back fence: a deep thump under a wet slap. */
  fence(): void {
    const g = this._ready();
    if (!g) return;
    const t = g.ctx.currentTime;
    if (this._budget.admit(t, DEPTH_MIX.thump.lenS, 3))
      playThump(g.ctx, g.oneShots, t, FENCE_THUMP);
  }

  /** One bomb a throw comes down at depth `u`: a weighty thump, lower and softer far away. */
  landed(u: number, hit: boolean): void {
    const g = this._ready();
    if (!g) return;
    const t = g.ctx.currentTime;
    const k = thumpFor(u, hit);
    if (this._budget.admit(t, DEPTH_MIX.thump.lenS, 2))
      playThump(g.ctx, g.oneShots, t, k.gain, k.pitch);
  }

  /** Water comes down on a bush with nobody out: a small plop. */
  plop(): void {
    const g = this._ready();
    if (!g) return;
    const t = g.ctx.currentTime;
    if (this._budget.admit(t, 0.16, 1)) playPlop(g.ctx, g.oneShots, t);
  }

  /** A creature was splashed: its own pop, if it has one. */
  creature(id: string, pitch = 1): void {
    const v = creatureVoiceOf(id);
    const g = this._ready();
    if (!g) return;
    const t = g.ctx.currentTime;
    if (v && this._budget.admit(t, 0.3, 2)) playCreature(g.ctx, g.oneShots, t + 0.005, v, pitch);
    if (layerOn('vocal', pageSearch()) && this._budget.admit(t, 0.4, 1)) {
      const voc = vocalFor(id);
      playVocal(g.ctx, g.oneShots, t + 0.03, voc.kind, voc.pitch * pitch);
    }
  }

  /** A hit in a chain of `chain` links: a soft bell pip, a step higher each time (none for the first). */
  chainPip(chain: number): void {
    const hz = chainPipHz(chain);
    const g = this._ready();
    if (hz === null || !g || !layerOn('chain', pageSearch())) return;
    const t = g.ctx.currentTime;
    if (this._budget.admit(t, CHAIN.lenS, 1))
      playPip(g.ctx, g.oneShots, t + 0.01, hz, CHAIN.gain, CHAIN.lenS);
  }

  /** A bandleader joins the collection: a bright flourish in the Garden's key. */
  freed(): void {
    const g = this._ready();
    if (!g || !layerOn('fanfare', pageSearch())) return;
    this.duck(1600);
    const t = g.ctx.currentTime;
    if (this._budget.admit(t, 0.9, 3)) playFlourish(g.ctx, g.oneShots, t + 0.02);
  }

  /** The charged bomb lands: a deep boom. */
  superBoom(): void {
    const g = this._ready();
    if (!g || !layerOn('charge', pageSearch())) return;
    this.duck(1400);
    const t = g.ctx.currentTime;
    if (this._budget.admit(t, 0.9, 3)) playBoom(g.ctx, g.oneShots, t);
  }

  /** How full the band is (0 silent to 1 whole): the air under it thins as it fills and returns when it quiets. */
  bandShare(share: number): void {
    const g = this._ready();
    if (g) this._bed?.setBand(bandFade(share), g.ctx.currentTime);
  }

  /** A big moment plays: the bed ducks under it. */
  duck(ms = MOMENT_DUCK_MS): void {
    const g = this._ready();
    if (g) this._bed?.duck(g.ctx.currentTime, ms / 1000);
  }

  /** Where the moments' synth plays (the limiter in front of the garden bus), or null when the Garden's sound is off. */
  momentOut(): AudioNode | null {
    return this._ready()?.oneShots ?? null;
  }

  /** May a moment voice of `lenS` seconds start now (the cap; louder `priority` sounds displace quiet ones)? */
  admitVoice(lenS: number, priority = 2): boolean {
    const g = this._ready();
    return g ? this._budget.admit(g.ctx.currentTime, lenS, priority) : true;
  }

  private _ready(): Graph | null {
    if (!this._on || !audioBus.ready) return null;
    return this._graphFor();
  }

  private _graphFor(): Graph | null {
    const ctx = audioBus.context;
    const bus = audioBus.bus(GARDEN_BUS);
    const hit = audioBus.bus(HIT_BUS);
    if (!ctx || !bus || !hit) return null;
    if (this._graph?.ctx === ctx) return this._graph;
    bus.gain.value = BUS_LEVEL;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = LIMITER.threshold;
    comp.knee.value = LIMITER.knee;
    comp.ratio.value = LIMITER.ratio;
    comp.attack.value = LIMITER.attackS;
    comp.release.value = LIMITER.releaseS;
    comp.connect(bus);
    const farIn = ctx.createBiquadFilter();
    farIn.type = 'lowpass';
    farIn.frequency.value = DEPTH_MIX.nearHz;
    const wet = ctx.createGain();
    wet.gain.value = 0;
    const verb = ctx.createConvolver();
    verb.buffer = makeTail(ctx, DEPTH_MIX.tailS);
    farIn.connect(hit);
    farIn.connect(wet).connect(verb).connect(hit);
    this._graph = { ctx, oneShots: comp, farIn, wet };
    return this._graph;
  }
}

export const gardenSound = new GardenSound();

declare global {
  interface Window {
    /** Test builds only: the Garden's sound, for the level checks and QA. */
    __gardenSound?: GardenSound;
  }
}
if (TEST_LINKS_ENABLED && typeof window !== 'undefined') window.__gardenSound = gardenSound;
