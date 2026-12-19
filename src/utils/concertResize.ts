import { restartWhenSettled } from './settledRestart';

/**
 * What a change of the screen's size does to the Concert (pure, unit-tested). A phone's address bar
 * hiding, Poki's frame collapsing or a window nudged changes the view a little: the cameras are
 * refitted and edge-pinned things re-place themselves, but the scene keeps running (a restart ends
 * the run, saves the bank and fires the funnel's start again). Only a turn of the phone, or a
 * change big enough that the layout no longer fits, restarts it.
 */

/** A view size in logical px. */
export interface LaidOutSize {
  readonly width: number;
  readonly height: number;
  readonly portrait: boolean;
}

/** A change smaller than this share of the size the scene was laid out for is absorbed without a restart. */
export const RESTART_CHANGE_SHARE = 0.12;

/** What a resize does: nothing beyond the camera refit, or a restart of the scene. */
export type ResizeAction = 'keep' | 'restart';

/** Decides what the Concert does when the view goes from `laidOut` (what it was built for) to `next`. */
export function concertResizeAction(laidOut: LaidOutSize, next: LaidOutSize): ResizeAction {
  if (next.portrait !== laidOut.portrait) return 'restart';
  const wide = Math.abs(next.width - laidOut.width) / laidOut.width;
  const tall = Math.abs(next.height - laidOut.height) / laidOut.height;
  return Math.max(wide, tall) > RESTART_CHANGE_SHARE ? 'restart' : 'keep';
}

let restartedBySize = false;

/** Marks that the Concert is about to be restarted because the screen changed shape, not because play moved on. */
export function markSizeRestart(): void {
  restartedBySize = true;
}

/** True once after a size restart: the scene that opens then is the same visit, so the funnel does not count it again. */
export function takeSizeRestart(): boolean {
  const was = restartedBySize;
  restartedBySize = false;
  return was;
}

/** True while a size restart is under way (not consumed): the Concert's shutdown reads it to carry the band across. */
export function peekSizeRestart(): boolean {
  return restartedBySize;
}

/** The part of a scene this needs to be restarted. */
interface RestartableScene {
  readonly scene: { restart(data?: object): unknown; readonly settings: { readonly data: object } };
}

/** Tracks the size the Concert was laid out for and decides, per resize, whether it restarts. */
export class ConcertLayoutWatch {
  private _laidOut: LaidOutSize;

  /** @param _view the live view (its size is read each time) */
  constructor(private readonly _view: LaidOutSize) {
    this._laidOut = this._read();
  }

  private _read(): LaidOutSize {
    const { width, height, portrait } = this._view;
    return { width, height, portrait };
  }

  /** The Concert has just started: its layout is for the view as it is now. */
  noteStart(): void {
    this._laidOut = this._read();
  }

  /** The view changed under a running Concert: keep going, or restart (at once when turned, else once the size settles). */
  onResize(scene: RestartableScene, turned: boolean): void {
    if (concertResizeAction(this._laidOut, this._read()) === 'keep') return;
    markSizeRestart();
    if (turned) scene.scene.restart(scene.scene.settings.data);
    else restartWhenSettled(scene);
  }
}
