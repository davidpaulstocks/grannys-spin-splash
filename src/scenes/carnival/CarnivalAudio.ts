/** The carnival's sound: the place's band grows with the chain, and every hit sings a note in the key. */

import { audioBus } from '../../audio/AudioBus';
import { audioOrchestra } from '../../audio/AudioOrchestra';
import { waterSound } from '../../audio/WaterSound';
import { BAND_SEATS, SINGERS_FOR_TUNE } from './carnival.data';
import { bandLevel, seatCharges } from './carnivalRules';

const PAN_SPREAD = 1.6;
/** How long a leaving world's band is left ringing in case the next world takes it over. */
const HANDOVER_MS = 600;
/** Master fade back to full when a world starts (an earlier world's exit used to leave it at zero). */
const MASTER_RESTORE_MS = 60;
/** The stop a leaving world has queued; the next world's start cancels it, so the band never goes quiet between worlds. */
/** The band's level a world that takes over from another opens at, so the groove is carried and winds down by itself. */
const CARRIED_LEVEL = 0.55;
let pendingStop: ReturnType<typeof setTimeout> | null = null;

export class CarnivalAudio {
  private _level = 0;
  private _hits = 0;
  private _on = false;
  private _starting: ReturnType<typeof setTimeout> | null = null;
  /** The climax: the band is silent but for the heartbeat the cage plays. */
  hush = false;

  /** Starts the place's band (silent until the browser lets sound start). */
  start(worldId: string): void {
    audioBus.init();
    audioBus.fadeIn(MASTER_RESTORE_MS);
    if (pendingStop !== null) {
      clearTimeout(pendingStop);
      this._level = CARRIED_LEVEL;
    }
    pendingStop = null;
    const pans = Array.from(
      { length: BAND_SEATS },
      (_, i) => (i / (BAND_SEATS - 1) - 0.5) * PAN_SPREAD,
    );
    this._on = true;
    // Seating the band (voices, effects) is several ms: done in the task after the world's build, not in it.
    this._starting = setTimeout(() => {
      this._starting = null;
      audioOrchestra.start(worldId, pans);
    }, 0);
  }

  /** A hit sounds: the scale climbs with the chain, the seat answers if it was an instrument. */
  hit(nowMs: number, seat: number | null, x: number, width: number): void {
    this._hits++;
    audioOrchestra.coinLanded(nowMs);
    if (seat !== null) audioOrchestra.onSpinnerHit(seat);
    waterSound.splash(Math.max(-1, Math.min(1, (x / width) * 2 - 1)));
  }

  /** A shot leaves the muzzle. */
  shot(touch: boolean, first: boolean): void {
    if (first || touch) waterSound.blast(0, first ? 1 : 0.5);
  }

  /** Per frame. */
  update(dtS: number, silencedSeats: readonly boolean[], singing: number, floor = 0): void {
    if (!this._on) return;
    this._level = bandLevel(this._level, this._hits, dtS);
    // Enough singers at their showpiece: the whole band plays the tune.
    if (singing >= SINGERS_FOR_TUNE) this._level = Math.max(this._level, 0.95);
    this._level = Math.max(this._level, floor);
    this._hits = 0;
    const charges = seatCharges(this.hush ? 0 : this._level).map((c, i) =>
      silencedSeats[i] ? 0 : c,
    );
    audioOrchestra.updateMix(charges.map((charge) => ({ charge })));
  }

  /** A bigger flourish (power-up, perfect, boss down). */
  accent(name: 'combo' | 'full' | 'powerup' | 'cheer', level = 1): void {
    audioOrchestra.accent(name, level);
  }

  stop(): void {
    this._on = false;
    if (this._starting !== null) clearTimeout(this._starting);
    this._starting = null;
    waterSound.setFiring(false);
    if (pendingStop !== null) clearTimeout(pendingStop);
    pendingStop = setTimeout(() => {
      pendingStop = null;
      audioOrchestra.stop();
    }, HANDOVER_MS);
  }
}
