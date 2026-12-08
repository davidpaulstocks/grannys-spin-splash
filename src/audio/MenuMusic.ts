/**
 * Granny's travelling theme as the game's menu and map soundtrack. It is its own `AudioOrchestra` (the
 * same engine, a second instance) on its own sub-bus of the master, so it can play under the map, the
 * pickers and the pause screen without touching the show's band, cross-fade with a place's band as
 * Granny walks near and away, and carry on unbroken from one scene to the next (it never restarts from
 * the top). Everything goes through `audioBus`, so its mute and ad fades cover it. A browser will not
 * play sound before the first press: until then this waits, and starts by itself once audio is allowed.
 */

import { audioBus } from './AudioBus';
import { AudioOrchestra } from './AudioOrchestra';
import { TRAVELLING_SCORE } from './scores';
import { compositePlayer } from './orchestra/synth/SynthPlayer';

/** The menu music's sub-bus on the master. */
export const MENU_BUS = 'menu';
/** How loud it is on the map, in the pickers and on the pause screen (a share of its own full level). */
export const MENU_LEVELS = { map: 1, picker: 0.6, pause: 0.6 } as const;
/** The fade for a change of scene, ms. */
export const MENU_FADE_MS = 500;
/** The musicians are driven at full charge all the time; the mix is topped up this often, ms. */
const KEEP_ALIVE_MS = 120;
/** How far the seats are panned across the stage. */
const PAN_SPREAD = 0.6;

export class MenuMusic {
  private readonly _orchestra = new AudioOrchestra(compositePlayer, () => audioBus.bus(MENU_BUS));
  private _timer: ReturnType<typeof setInterval> | null = null;
  private _releaseTimer: ReturnType<typeof setTimeout> | null = null;
  private _level = 0;

  /** Whether the theme is running now. */
  get playing(): boolean {
    return this._orchestra.isPlaying(TRAVELLING_SCORE.id);
  }

  /** The level it is heading for. */
  get level(): number {
    return this._level;
  }

  /**
   * Plays the theme at `level` (0 to 1) over `ms`, starting it if it is not playing and carrying on
   * from where it is if it is. Safe to call every frame; before the first press the audio context
   * is merely made, and the music begins when the browser lets it.
   */
  ensure(level: number, ms = MENU_FADE_MS): void {
    this._cancelRelease();
    audioBus.init();
    audioBus.resume();
    if (!this.playing) this._begin(level);
    this._set(level, ms);
  }

  /** Fades to `ms` then stops the theme (a show begins, or the pause screen closes); a later `ensure` brings it back from the top. */
  release(ms = MENU_FADE_MS): void {
    if (!this.playing) return;
    this._set(0, ms);
    this._cancelRelease();
    this._releaseTimer = setTimeout(() => this._stop(), ms + KEEP_ALIVE_MS);
  }

  private _begin(level: number): void {
    const count = TRAVELLING_SCORE.lineup.length;
    const pans = Array.from({ length: count }, (_, i) =>
      count > 1 ? ((i / (count - 1)) * 2 - 1) * PAN_SPREAD : 0,
    );
    // Silent at first, so the fade-in is a fade, and no sound before the level is set.
    audioBus.setBusLevel(MENU_BUS, 0, 0);
    this._orchestra.start(TRAVELLING_SCORE.id, pans);
    this._keepAlive(count);
    this._level = level;
  }

  /** Every musician at full charge, and the note queue drained so it cannot grow. */
  private _keepAlive(count: number): void {
    const charges = Array.from({ length: count }, () => ({ charge: 1 }));
    const tend = (): void => {
      this._orchestra.updateMix(charges);
      this._orchestra.pollNotes();
      this._orchestra.pollEntrances();
    };
    tend();
    if (this._timer === null) this._timer = setInterval(tend, KEEP_ALIVE_MS);
  }

  private _set(level: number, ms: number): void {
    this._level = level;
    audioBus.setBusLevel(MENU_BUS, level, ms);
  }

  private _stop(): void {
    this._orchestra.stop();
    if (this._timer !== null) clearInterval(this._timer);
    this._timer = null;
  }

  private _cancelRelease(): void {
    if (this._releaseTimer !== null) clearTimeout(this._releaseTimer);
    this._releaseTimer = null;
  }
}

/** The game's one menu music. */
export const menuMusic = new MenuMusic();
