/**
 * Plays the listening page's second row: every synthesised voice in turn on
 * its short phrase, and every material's water impact three times at rising
 * strength. One audition runs at a time; starting another stops the chain.
 */

import type Phaser from 'phaser';

import { audioBus } from '../../audio/AudioBus';
import { MATERIALS } from '../../audio/asmr/materials';
import { SYNTH_INSTRUMENT_IDS } from '../../audio/orchestra/synth/registry';
import { compositePlayer } from '../../audio/orchestra/synth/SynthPlayer';
import { stylesOf } from '../../audio/blasterVoices/voiceFamilies';
import { VOICE_FAMILY_IDS } from '../../audio/blasterVoices/voices.data';
import { waterSound } from '../../audio/WaterSound';
import {
  BLASTER_BLAST_AT,
  BLASTER_BLAST_COUNT,
  BLASTER_BLAST_STEP,
  BLASTER_SPRAY_SECONDS,
  BLASTER_TAIL,
  WATER_GAP,
  WATER_STEP,
  WATER_STRENGTHS,
  synthPhrase,
} from './auditions';

const MS_PER_SECOND = 1000;
const FADE_MS = 120;
/** A note starts this long after it is scheduled, so the first is not clipped. */
const LEAD_SECONDS = 0.05;
const GAIN = 1;

export class AuditionRunner {
  private _timer: Phaser.Time.TimerEvent | null = null;

  /** `show` puts a line of text on the page's card. */
  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _show: (text: string) => void,
  ) {}

  /** Stops whatever chain is running. */
  stop(): void {
    this._timer?.remove(false);
    this._timer = null;
    waterSound.setFiring(false);
  }

  /** Plays every synthesised voice, one after the other, with its id on the card. */
  synths(): void {
    if (!this._begin()) return;
    this._chain(SYNTH_INSTRUMENT_IDS.length, (index) => {
      const id = SYNTH_INSTRUMENT_IDS[index];
      const ctx = audioBus.context;
      const master = audioBus.master;
      if (!id || !ctx || !master) return 0;
      this._show(id);
      const phrase = synthPhrase(id);
      const start = ctx.currentTime + LEAD_SECONDS;
      for (const note of phrase.notes) {
        compositePlayer.play(ctx, master, note.instrument, note.midi, start + note.at, {
          gain: GAIN,
          ...(note.hold === undefined ? {} : { holdSeconds: note.hold }),
        });
      }
      return phrase.seconds;
    });
  }

  /**
   * Plays the water: each material's impact three times soft to hard, then every blaster voice
   * (two seconds of its spray, then three tap blasts).
   */
  water(): void {
    if (!this._begin()) return;
    this._chain(MATERIALS.length + VOICE_FAMILY_IDS.length, (index) => {
      const family = VOICE_FAMILY_IDS[index - MATERIALS.length];
      if (family) return this._blasterVoice(family);
      const material = MATERIALS[index];
      if (!material) return 0;
      this._show(`water on ${material}`);
      WATER_STRENGTHS.forEach((strength, i) => {
        this._scene.time.delayedCall(i * WATER_STEP * MS_PER_SECOND, () =>
          waterSound.impact(material, 0, strength),
        );
      });
      return WATER_STRENGTHS.length * WATER_STEP + WATER_GAP;
    });
  }

  /** One blaster voice: its spray for a couple of seconds, then its blast three times. Returns how long it takes. */
  private _blasterVoice(family: (typeof VOICE_FAMILY_IDS)[number]): number {
    const styles = stylesOf(family);
    const style = styles[0];
    if (!style) return 0;
    this._show(`blaster voice: ${family} (${styles.length} styles)`);
    waterSound.setBlaster(style);
    waterSound.setFiring(true);
    this._scene.time.delayedCall(BLASTER_SPRAY_SECONDS * MS_PER_SECOND, () =>
      waterSound.setFiring(false),
    );
    for (let i = 0; i < BLASTER_BLAST_COUNT; i++) {
      this._scene.time.delayedCall(
        (BLASTER_BLAST_AT + i * BLASTER_BLAST_STEP) * MS_PER_SECOND,
        () => waterSound.blast(0),
      );
    }
    return BLASTER_BLAST_AT + BLASTER_BLAST_COUNT * BLASTER_BLAST_STEP + BLASTER_TAIL;
  }

  /** A tap is a real user gesture, which is what lets the browser make sound. */
  private _begin(): boolean {
    this.stop();
    audioBus.init();
    audioBus.resume();
    audioBus.fadeIn(FADE_MS);
    return audioBus.context !== null;
  }

  /** Runs `step(0)`, then `step(1)` after the seconds it returns, and so on to `count`. */
  private _chain(count: number, step: (index: number) => number): void {
    const run = (index: number): void => {
      if (index >= count) {
        this._timer = null;
        this._show('');
        return;
      }
      const seconds = step(index);
      this._timer = this._scene.time.delayedCall(seconds * MS_PER_SECOND, () => run(index + 1));
    };
    run(0);
  }
}
