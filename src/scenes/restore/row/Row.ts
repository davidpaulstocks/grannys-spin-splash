/**
 * row/ (overnight lane B): COLLECTING made visible. The bandleaders freed so far stand at the
 * front of the stage beside Granny's hands, newest nearest, bobbing on the beat; each musician
 * who comes back makes them hop, the bandleader coming back makes them dance, and when the bus
 * parks they climb aboard. The next place's sad, caged bandleader floats in a small bubble in the
 * stage's corner from the first frame. No words, no numbers. The hop asks calm/ for a `pop` slot
 * and is skipped when none is free. Pictures load on demand (the kit never loads them).
 */

import { audioOrchestra } from '../../../audio/AudioOrchestra';
import { LOW_POWER } from '../../../config';
import { bandleaderFor } from '../../../entities/bandleader/bandleader.data';
import { MAP_PLACES } from '../../../entities/world/mapPlaces.data';
import { saveManager } from '../../../systems/SaveManager';
import { view } from '../../../utils/view';
import { loadPictures } from '../../../utils/onDemandArt';
import type { RestoreContext, RowPort } from '../restore.types';
import { isPlaceDone, nextRestorePlace } from '../restoreState';
import { NextBubble } from './NextBubble';
import { RosterFigures } from './RosterFigures';
import { FETCH, MOTION, RIDE } from './row.data';
import { beatPhaseOf, collectedOrder, planRow, type RowView } from './rowRules';

const JOURNEY = MAP_PLACES.map((p) => p.id);

/** The screen as `planRow` reads it. */
function liveView(): RowView {
  return {
    left: view.left,
    right: view.right,
    bottom: view.bottom,
    height: view.height,
    centreX: view.centreX,
    portrait: view.portrait,
  };
}

export class Row implements RowPort {
  private _figures: RosterFigures | null = null;
  private _bubble: NextBubble | null = null;
  private _danceUntil = 0;
  private _pictures: { key: string; path: string }[] = [];
  private _tries = 0;
  private _nextTryAt = 0;

  constructor(private readonly _ctx: RestoreContext) {}

  get shown(): number {
    return this._figures?.count ?? 0;
  }

  get nextShown(): boolean {
    return this._bubble !== null;
  }

  start(): void {
    const { scene, run, bus } = this._ctx;
    const save = saveManager.load();
    const order = collectedOrder(JOURNEY, run.placeId, (id) => isPlaceDone(save, id));
    const next = nextRestorePlace(run.placeId);
    const plan = planRow(liveView(), order.length, next !== null, LOW_POWER);
    const shown = order.slice(0, plan.slots.length);
    const pictures: { key: string; path: string }[] = [];
    for (const id of shown) {
      const def = bandleaderFor(id);
      if (def) pictures.push({ key: def.spriteKey, path: def.path });
    }
    const nextDef = next === null ? undefined : bandleaderFor(next);
    if (nextDef) pictures.push({ key: nextDef.sadKey, path: nextDef.sadPath });
    this._pictures = pictures;
    this._fetch(scene.time.now);
    this._figures = new RosterFigures(scene, shown, plan);
    if (next !== null && plan.bubble) this._bubble = new NextBubble(scene, next, plan.bubble);
    bus.on('back', () => this._cheer());
    bus.on('leaderBack', () => {
      this._danceUntil = scene.time.now + MOTION.danceMs;
      this._cheer();
    });
    bus.on('busArrived', () => this._ride());
  }

  update(time: number): void {
    const phase = beatPhaseOf(audioOrchestra.beatPhase(), time);
    this._figures?.update(phase, time < this._danceUntil);
    this._fetch(time);
    this._bubble?.dress();
    this._bubble?.update();
  }

  destroy(): void {
    this._figures?.destroy();
    this._bubble?.destroy();
    this._figures = null;
    this._bubble = null;
  }

  /**
   * Asks for any picture still missing, once the scene's loader is idle (files added while another
   * lane's load is running can be lost, so this tries again a few times, half a second apart).
   */
  private _fetch(time: number): void {
    if (this._tries >= FETCH.tries || time < this._nextTryAt) return;
    const { scene } = this._ctx;
    if (this._pictures.every((p) => scene.textures.exists(p.key))) return;
    if (scene.load.isLoading()) return;
    this._tries += 1;
    this._nextTryAt = time + FETCH.gapMs;
    loadPictures(scene, this._pictures, () => undefined);
  }

  /** Every figure hops, one after its neighbour, if calm/ has a slot of attention to spare. */
  private _cheer(): void {
    const { calm } = this._ctx.ports;
    if (!this._figures || this._figures.count === 0 || this._ctx.run.leaving) return;
    if (!calm.request('pop')) return;
    this._figures.cheer(() => calm.release('pop'));
  }

  /** The bus has parked: the collected band climbs aboard, and the bubble goes to the window. */
  private _ride(): void {
    const door = { x: view.right - RIDE.doorFromEdge, y: this._figures?.footY() ?? 0 };
    this._figures?.ride(door);
    this._bubble?.flyTo(view.right - RIDE.windowFromEdge, door.y - RIDE.windowLift);
  }
}
