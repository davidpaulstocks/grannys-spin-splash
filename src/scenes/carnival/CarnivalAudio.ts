/**
 * The carnival's sound: every splash lands at once with its own layered impact (`hitsound/`: a splat, a pop,
 * a thump for big things) and plays the next note of Granny's tune on the place's lead instrument, the pop
 * tuned to the same note; the band grows while the player splashes and thins when they stop (see `music/`
 * and docs/CARNIVAL_MUSIC_BUILD_2026-12-23.md); the boss is a drum duet, the cage is a heartbeat under a
 * muffled band, its burst the world's own Splash Frenzy onto the closing chord, and between worlds the
 * music never stops.
 */

import { audioBus } from '../../audio/AudioBus';
import { audioOrchestra, BAND_BUS } from '../../audio/AudioOrchestra';
import { HitVoicePlayer } from '../../audio/hits/HitVoicePlayer';
import { gardenSound } from '../../audio/garden/gardenSound';
import { BAND_FULL_LAYERS } from '../../audio/garden/ambience/ambience.data';
import { HIT_GATE } from '../../audio/hits/hitVoices.data';
import { HUM_INSTRUMENT } from '../../audio/orchestra/HumDirector';
import { sampleBank } from '../../audio/orchestra/SampleBank';
import type { InstrumentId } from '../../audio/orchestra/score.types';
import { waterSound } from '../../audio/WaterSound';
import { resolveScore } from '../../audio/scores';
import { LOW_POWER } from '../../config';
import { saveManager } from '../../systems/SaveManager';
import { TEST_LINKS_ENABLED } from '../../systems/testSave';
import { bossFeelFinal, creatureCry, landHit, lastBlow } from './hitsound/hitSound';
import type { HitMaterial } from './hitsound/hitPlan.data';
import { activeMusic, forcedWatch, setActiveMusic } from './music/active';
import { CarnivalMusic } from './music/CarnivalMusic';
import { cadenceAfterBurstMs, rollCallPlaces } from './music/climaxTiming';
import { BAND_TRIM } from './music/music.data';
import { beginSeam, endSeam, seamAfterChord } from './music/seam';
import type { MusicWatch } from './music/musicWatch';
import { voiceFor, type SplatSource } from './music/voiceFor';

const PAN_SPREAD = 1.6;
/** How long a leaving world's band is left ringing in case the next world takes it over. */
const HANDOVER_MS = 600;
/** Master fade back to full when a world starts (an earlier world's exit used to leave it at zero). */
const MASTER_RESTORE_MS = 60;
/** The seats the singing characters play (a singer's id picks one). */
const SINGER_SEATS = [1, 3, 5, 2, 4, 6, 7, 0];
/** A world opens humming its tune on a soft sung "ooh" that holds each note (a music box cannot, and a phone's speaker hears little else of the opening bed); on a handheld it is lifted this much. */
const CARNIVAL_HUM_VOICE: InstrumentId = 'syn_vox_ooh';
const HUM_HANDHELD_BOOST = 1.6;
/** What a splash with no creature of its own (a missile shot down, a bolt on a rail) sounds like. */
const GENERIC: SplatSource = { id: 'generic', kind: 'plain', behaviour: 'straight', size: 100 };
/** The stop a leaving world has queued; the next world's start cancels it, so the band never goes quiet between worlds. */
let pendingStop: ReturnType<typeof setTimeout> | null = null;
/** One player for every world's hits: its voices are drawn once an audio context, its cap is shared. */
const hitVoices = new HitVoicePlayer(LOW_POWER ? HIT_GATE.maxVoicesLowPower : HIT_GATE.maxVoices);
/** The size a boss's hit is voiced at (his material already says he is big). */
const BOSS_VOICE_SIZE = 150;

/** How a splash lands: its link in the chain, whether it finishes its target, and a bullseye. */
export interface HitFeel {
  readonly chain: number;
  readonly final: boolean;
  readonly bullseye: boolean;
}
const LONE: HitFeel = { chain: 1, final: true, bullseye: false };
const panOf = (x: number, width: number): number => Math.max(-1, Math.min(1, (x / width) * 2 - 1));

/** Draws the hits' voices now (the warm-up), so the first splash does not pay for them. */
export function primeHitVoices(): void {
  hitVoices.prime();
}

export class CarnivalAudio {
  private readonly _music = new CarnivalMusic(audioOrchestra, LOW_POWER);
  private _on = false;
  private _placeId = '';
  private _starting: ReturnType<typeof setTimeout> | null = null;
  /** The launcher's weight (0 the starter, 1 the ladder's top): a stronger one splashes louder and heavier. */
  private _power = 0;
  /** The climax: the band is muffled and light, under the heartbeat the cage plays. */
  hush = false;
  /** The band's first layer has come in: the tune is the player's now, so the hum that offered it stops. */
  private _tuneTaken = false;
  /** The next worlds' recordings have been asked for (when this world's boss arrives). */
  private _hurried = false;

  /** Starts the place's music: its bed and the hum of its tune at once, its band as the player earns it (silent until the browser lets sound start). */
  start(worldId: string): void {
    audioBus.init();
    audioBus.fadeIn(MASTER_RESTORE_MS);
    if (pendingStop !== null) clearTimeout(pendingStop);
    pendingStop = null;
    endSeam();
    this._placeId = worldId;
    this._tuneTaken = false;
    this._hurried = false;
    const lineup = resolveScore(worldId).lineup.length;
    const seats = this._music.seats(lineup);
    const pans = Array.from({ length: seats }, (_, i) =>
      seats > 1 ? (i / (seats - 1) - 0.5) * PAN_SPREAD : 0,
    );
    this._music.climax.onCadence = seamAfterChord;
    this._music.start(worldId, lineup);
    setActiveMusic(this._music);
    if (import.meta.env.DEV || TEST_LINKS_ENABLED)
      void import('./music/musicDebug').then((m) => m.installMusicDebug(this._music));
    this._on = true;
    gardenSound.start(worldId);
    // Seating the band (voices, effects) is several ms: done in the task after the world's build, not in it.
    this._starting = setTimeout(() => {
      this._starting = null;
      audioOrchestra.hum.enabled = true;
      Object.assign(audioOrchestra.hum, {
        boost: this._tuneTaken ? 0 : LOW_POWER ? HUM_HANDHELD_BOOST : 1,
        voice: CARNIVAL_HUM_VOICE,
        holdNotes: true,
      });
      audioOrchestra.start(worldId, pans);
    }, 0);
  }

  /** A splash on a target: its impact at once, its pop on the tune's next note, the note itself a moment later on the band's grid (an instrument answers on its own seat). */
  hit(
    nowMs: number,
    seat: number | null,
    x: number,
    width: number,
    source = GENERIC,
    feel = LONE,
  ): void {
    let note: number | null = null;
    if (seat !== null) this._music.instrument(seat);
    else note = this._music.splat(nowMs, source);
    const material = source === GENERIC ? 'plain' : voiceFor(source);
    if (!this.splashOn(material, source.size, x, width, feel, note))
      waterSound.splash(panOf(x, width));
    if (!creatureCry(source.id, feel.final)) gardenSound.creature(source.id);
    gardenSound.chainPip(feel.chain);
  }

  /** A splash on a target of the wave (a singer plays its own seat). */
  hitTarget(
    nowMs: number,
    def: SplatSource,
    id: number,
    x: number,
    width: number,
    feel = LONE,
  ): void {
    const seat = def.kind === 'singer' ? (SINGER_SEATS[id % SINGER_SEATS.length] ?? 0) : null;
    this.hit(nowMs, seat, x, width, def, feel);
  }

  /** The impact of a splash on something of `material` and `size` px, at once (no band needed); `note` tunes its pop to the tune's note. False when it was not heard (muted, sound not started, or a hit this moment already). */
  splashOn(
    material: HitMaterial,
    size: number,
    x: number,
    width: number,
    feel = LONE,
    note: number | null = null,
  ): boolean {
    const chord = audioOrchestra.currentChordPitches();
    const ask = {
      material,
      size,
      chord,
      power: this._power,
      ...feel,
      ...(note === null ? {} : { note }),
    };
    const route = gardenSound.route();
    const played = landHit(hitVoices, ask, panOf(x, width), route);
    if (played) route?.done();
    return played;
  }

  /** The launcher in Granny's hands changed: `power` 0 (the starter) to 1 (the ladder's top). */
  setLauncherPower(power: number): void {
    this._power = Math.max(0, Math.min(1, power));
  }

  /** A shield takes the splash: a clang. */
  shield(x: number, width: number): void {
    this.splashOn('shield', BOSS_VOICE_SIZE, x, width);
  }

  /** A hit on the boss: his body is the bass drum, his weak point the timpani; a hit while he cannot be hurt a dull knock. */
  bossHit(
    kind: 'body' | 'weak' | 'muted',
    boss: { readonly hp: number; readonly maxHp: number },
    x: number,
    width: number,
    chain = 1,
  ): void {
    this._music.bossHit(kind, boss.hp / Math.max(1, boss.maxHp));
    const feel = { chain, final: bossFeelFinal(boss.hp), bullseye: false };
    if (!this.splashOn(`boss-${kind}`, BOSS_VOICE_SIZE, x, width, feel))
      waterSound.splash(panOf(x, width));
  }

  /** The last blow: a held breath, then the crash, the drums and the home chord. */
  bossFinal(): void {
    lastBlow();
    this._music.bossFinal();
  }

  /** The cage's urgency each frame (0 calm to 1 racing): true when the band plays its heartbeat (else the caller keeps its own). */
  cage(urgency: number): boolean {
    return this._music.climax.cage(urgency);
  }

  /** A crack of the cage's bars, or a padlock bursting off: the next note of the tune on the caged singer. */
  crack(fallbackLevel: number): void {
    if (!this._music.climax.crack()) this.accent('combo', fallbackLevel);
  }

  /** The cage bursts: the fanfare, the whole band in the world's Splash Frenzy, the singer carrying the tune home onto the closing chord. */
  burst(): void {
    if (!this._music.burst(cadenceAfterBurstMs())) this.accent('full', 5);
  }

  /** The singer joins the collection: everyone freed so far plays one note in turn, ending on the new one (`places` overrides the album). */
  rollCall(places?: readonly string[]): void {
    const order = places ?? rollCallPlaces(saveManager.load(), this._placeId);
    gardenSound.freed();
    if (!this._music.climax.rollCall(order)) this.accent('full', 5);
  }

  /** A shot leaves the muzzle. */
  shot(touch: boolean, first: boolean): void {
    if (first || touch) waterSound.blast(0, first ? 1 : 0.5);
  }

  /** Per frame: the band grows with what the player has splashed, and rearranges for the calm and the boss. */
  update(silencedSeats: readonly boolean[], singing: number, watch: MusicWatch): void {
    if (!this._on) return;
    if (watch.bossShare !== null && !this._hurried) {
      // The next worlds' bands are fetched while this one's boss is fought, so they are in when they are needed.
      this._hurried = true;
      sampleBank.hurryBands();
    }
    const forced = forcedWatch();
    this._music.update(silencedSeats, this.hush, singing, forced ? { ...watch, ...forced } : watch);
    gardenSound.bandShare(this._music.layersPlaying / BAND_FULL_LAYERS);
    if (!this._tuneTaken && this._music.layersPlaying > 0) {
      this._tuneTaken = true;
      audioOrchestra.hum.boost = 0;
    }
  }

  /** A bigger flourish (power-up, perfect, boss down). */
  accent(name: 'combo' | 'full' | 'powerup' | 'cheer', level = 1): void {
    audioOrchestra.accent(name, level);
  }

  /** The world ends. A world that was won lands its closing chord and hands over to Granny's theme; any other leaves the band ringing for a moment in case the next world takes over. */
  stop(): void {
    const won = this._music.won;
    this._on = false;
    gardenSound.stop();
    if (this._starting !== null) clearTimeout(this._starting);
    this._starting = null;
    this._music.stop();
    if (activeMusic() === this._music) setActiveMusic(null);
    waterSound.setFiring(false);
    audioOrchestra.hum.enabled = false;
    Object.assign(audioOrchestra.hum, { boost: 1, voice: HUM_INSTRUMENT, holdNotes: false });
    audioBus.setBusLevel(BAND_BUS, 1, BAND_TRIM.ms);
    if (won) return beginSeam();
    if (pendingStop !== null) clearTimeout(pendingStop);
    pendingStop = setTimeout(() => {
      pendingStop = null;
      audioOrchestra.stop();
    }, HANDOVER_MS);
  }
}
