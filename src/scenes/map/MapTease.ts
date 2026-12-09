/**
 * The caged bandleaders teased beyond the next place: as Granny walks near a place that is still
 * for later, the bandleader waiting there fades in beside it in its cage, rattles once, and fades
 * out when she walks away (which ones is `teaseRules.ts`). Their pictures are fetched when first
 * wanted, a place at a time, and at most `TEASE_MAX` ever show, so only a few are held at once.
 */

import type Phaser from 'phaser';

import { bandleaderFor, leaderPictures } from '../../entities/bandleader/bandleader.data';
import { loadPictures } from '../../utils/onDemandArt';
import { CAGE_PICTURES } from '../show/cageArt';
import type { BuiltMap } from './buildMap';
import { captiveOffset } from './captiveRules';
import type { MapModel } from './mapModel';
import type { Point } from './mapRules';
import { teaseWanted } from './teaseRules';

/** Which bandleaders to tease is worked out this often, ms. */
const TEASE_EVERY_MS = 250;

export class MapTease {
  private _last = -TEASE_EVERY_MS;
  private readonly _showing = new Set<string>();
  private readonly _fetching = new Set<string>();

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _model: MapModel,
    private readonly _built: BuiltMap,
  ) {}

  /** A place stopped being for later (it has its own cage now): it is no longer teased. */
  forget(id: string): void {
    this._showing.delete(id);
  }

  /** Fades the right cages in and out for Granny at `feet`. */
  update(time: number, feet: Point): void {
    if (time - this._last < TEASE_EVERY_MS) return;
    this._last = time;
    const places = this._built.places;
    const later = this._model.places.filter((p) => places.get(p.id)?.look === 'later');
    const wanted = new Set(teaseWanted(feet, later, this._showing));
    for (const id of [...this._showing]) {
      if (wanted.has(id)) continue;
      this._showing.delete(id);
      const place = places.get(id);
      if (place?.look === 'later') place.setCaptive(false, { x: 0, y: 0 });
    }
    for (const id of wanted) {
      if (this._showing.has(id)) continue;
      const leader = bandleaderFor(id);
      if (!leader) continue;
      if (
        !this._scene.textures.exists(leader.sadKey) &&
        !this._scene.textures.exists(leader.spriteKey)
      ) {
        this._fetch(id, leaderPictures(leader, true));
        continue;
      }
      const spot = this._model.places.find((p) => p.id === id);
      if (!spot) continue;
      this._showing.add(id);
      places.get(id)?.setCaptive(true, captiveOffset(this._model, spot), 'tease');
    }
  }

  /** Fetches a bandleader's picture and the cage once; the next tick shows it if it is still wanted. */
  private _fetch(id: string, pictures: readonly { key: string; path: string }[]): void {
    if (this._fetching.has(id)) return;
    this._fetching.add(id);
    loadPictures(this._scene, [...CAGE_PICTURES, ...pictures], () => {
      this._fetching.delete(id);
    });
  }
}
