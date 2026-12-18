/**
 * The Concert's bank (no Phaser, unit-tested): the save's coins plus what the band has earned since
 * the last write. The pay clock's total only ever counts this visit; the bank writes the difference
 * to the save every two seconds, so leaving never loses anything and the number never resets.
 */

import { audioOrchestra } from '../../audio/AudioOrchestra';
import type { SaveData } from '../../types/save';
import { SAVE_EVERY_MS } from './concertPlay.data';

/** Where the save is read and written (the save manager, or a fake in tests). */
export interface BankStore {
  load(): SaveData;
  save(data: SaveData): void;
}

export class ConcertBank {
  /** The save's coins as of the last write. */
  private _vault: number;
  /** How much of `earned()` the save already holds. */
  private _banked = 0;
  private _sinceSave = 0;
  /** The landed total last frame, so a rise (a coin arriving) can be heard. */
  private _landed: number | null = null;

  /** `earned` is the pay clock's running total for this visit (it falls when a thief steals). */
  constructor(
    private readonly _store: BankStore,
    private readonly _earned: () => number,
  ) {
    this._vault = _store.load().vault;
  }

  /** Coins in the bank now: saved and not yet saved. */
  get coins(): number {
    return Math.max(0, this._vault + this._earned() - this._banked);
  }

  /** The number to show while coins are still flying: `landed` is the earned total less those in the air. */
  shown(landed: number): number {
    if (this._landed !== null && landed > this._landed)
      audioOrchestra.coinLanded(performance.now());
    this._landed = landed;
    return Math.max(0, this._vault + landed - this._banked);
  }

  /** One frame: writes to the save when two seconds have passed. */
  tick(deltaMs: number): void {
    this._sinceSave += deltaMs;
    if (this._sinceSave < SAVE_EVERY_MS) return;
    this.flush();
  }

  /** Writes what has been earned (or stolen) since the last write to the save. */
  flush(): void {
    this._sinceSave = 0;
    const earned = this._earned();
    if (earned === this._banked) return;
    this._write(earned - this._banked);
    this._banked = earned;
  }

  /** Coins straight into the bank (a prize, the dev tools). */
  give(coins: number): void {
    this.flush();
    this._write(Math.max(0, Math.floor(coins)));
  }

  /** Takes `price` out of the bank if it is there; true when paid. */
  spend(price: number): boolean {
    this.flush();
    if (price < 0 || this._vault < price) return false;
    this._write(-price);
    audioOrchestra.accent('full');
    return true;
  }

  /** The save has been changed elsewhere (a seat added): read its coins again. */
  refresh(): void {
    this._vault = this._store.load().vault;
  }

  private _write(delta: number): void {
    const save = this._store.load();
    this._vault = Math.max(0, save.vault + delta);
    this._store.save({ ...save, vault: this._vault });
  }
}
