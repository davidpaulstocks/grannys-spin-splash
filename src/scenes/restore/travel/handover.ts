/**
 * travel/'s hand-over (lane 10): once the bus is gone, a paper-coloured wipe slides across the
 * screen, the next place's art (fetched from the first padlock) is waited for within the budget,
 * and the scene goes on to the next place through `ctx.goTo`. If the art is late the painted
 * loading picture stands over the wipe, never a blank page. No timer: the wait counts the frame's own delta.
 */

import Phaser from 'phaser';

import { LoadingScreen } from '../../../ui/LoadingScreen';
import { addBaked, bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { COVER_HEIGHT, COVER_LEFT, COVER_TOP, COVER_WIDTH } from '../../../utils/view';
import { RESTORE_DEPTH, WIPE_MS } from '../restore.data';
import type { RestoreContext } from '../restore.types';
import { queueRestoreArt } from '../restoreLoad';
import { WIPE_KEY } from './travel.data';
import { handoverStep, showLoadingPicture } from './travelTimeline';

const WIPE_HALF = 4;

export class Handover {
  private _prefetched = false;
  private _loading: LoadingScreen | null = null;
  private _nextId: string | null = null;
  private _covered = false;
  private _waited = 0;
  private _went = false;

  constructor(private readonly _ctx: RestoreContext) {}

  /** Starts fetching the next place's pictures (once); everything has a stand-in, so nothing waits on it until the wipe. */
  prefetch(nextId: string): void {
    if (this._prefetched) return;
    this._prefetched = true;
    const { scene, run, grannyId } = this._ctx;
    queueRestoreArt(scene, nextId, run.blaster, grannyId);
    if (scene.load.list.size > 0) scene.load.start();
  }

  /** True when what was fetched has all arrived (or nothing was needed). */
  artReady(): boolean {
    const load = this._ctx.scene.load;
    return load.list.size === 0 && !load.isLoading();
  }

  /** The bus is gone: the wipe slides in from the left, then the wait begins. */
  begin(nextId: string): void {
    if (this._nextId !== null) return;
    this._nextId = nextId;
    this.prefetch(nextId);
    const scene = this._ctx.scene;
    bakeGraphicsRect(scene, WIPE_KEY, WIPE_HALF, WIPE_HALF, (g) => {
      g.fillStyle(COLOUR.cloud, 1);
      g.fillRect(-WIPE_HALF, -WIPE_HALF, WIPE_HALF * 2, WIPE_HALF * 2);
    });
    const wipe = addBaked(scene, WIPE_KEY).setOrigin(0, 0).setDepth(RESTORE_DEPTH.cover);
    wipe.setDisplaySize(COVER_WIDTH, COVER_HEIGHT).setPosition(COVER_LEFT - COVER_WIDTH, COVER_TOP);
    scene.tweens.add({
      targets: wipe,
      x: COVER_LEFT,
      duration: WIPE_MS,
      ease: 'Sine.InOut',
      onComplete: () => {
        this._covered = true;
      },
    });
  }

  /** One frame: once covered, goes on when the art is in or the budget is spent; shows the loading picture while it waits. */
  update(delta: number): void {
    if (!this._covered || this._went || this._nextId === null) return;
    const ready = this.artReady();
    if (showLoadingPicture(ready) && !this._loading) this._showLoading();
    this._waited += delta;
    if (handoverStep(ready, this._waited) === 'go') {
      this._went = true;
      this._ctx.goTo(this._nextId);
    }
  }

  private _showLoading(): void {
    const scene = this._ctx.scene;
    const screen = new LoadingScreen(scene, RESTORE_DEPTH.cover + 1, true);
    this._loading = screen;
    screen.setProgress(scene.load.progress);
    scene.load.on(Phaser.Loader.Events.PROGRESS, (v: number) => screen.setProgress(v));
  }

  destroy(): void {
    this._loading?.destroy();
    this._loading = null;
  }
}
