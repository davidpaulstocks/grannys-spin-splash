/**
 * The reveal after a show that restored a place for the first time: colour spreads from the place
 * with a ring, the road to the next place lights dot by dot, the next place opens with a pop, and
 * Granny hops along the road to it. The scene hands over what it has; this plays the beats and
 * says when it is done.
 */

import type Phaser from 'phaser';

import { MAP_PLACES } from '../../entities/world/mapPlaces.data';
import { placeStars } from '../../systems/Journey';
import type { SaveData } from '../../types/save';
import type { MapColour } from './MapColour';
import type { MapModel, MapPoint } from './mapModel';
import type { MapPlace } from './MapPlace';
import { MapRoad } from './MapRoad';

/** The colour spreads over this long, the road lights over this long, ms. */
const GROW_MS = 1200;
const LIGHT_MS = 800;

export interface MapRevealDeps {
  readonly scene: Phaser.Scene;
  readonly model: MapModel;
  readonly save: SaveData;
  readonly colour: MapColour | null;
  readonly road: MapRoad;
  readonly places: ReadonlyMap<string, MapPlace>;
  /** The place just restored and the one it opened (null at the end of the journey). */
  readonly restoredId: string;
  readonly openedId: string | null;
  /** The restored count in the HUD, once the colour has spread. */
  readonly onCounted: (restored: number) => void;
  /** The next place is now this one (Granny has reached it). */
  readonly onOpened: (id: string) => void;
  readonly onDone: () => void;
}

/** Plays the reveal. */
export function playReveal(d: MapRevealDeps): void {
  const { scene, save, colour, restoredId } = d;
  const stars = placeStars(save, restoredId);
  const here = d.model.places.find((p) => p.id === restoredId);
  const place = d.places.get(restoredId);
  place?.setLook('done', stars);
  place?.pop();
  colour?.setRestored(
    MAP_PLACES.filter((p) => p.id === restoredId || placeStars(save, p.id) > 0).map((p) => ({
      id: p.id,
      stars: p.id === restoredId ? stars : placeStars(save, p.id),
    })),
  );
  colour?.setGrow(restoredId, 0);
  const grow = { v: 0 };
  scene.tweens.add({
    targets: grow,
    v: 1,
    duration: GROW_MS,
    ease: 'Sine.Out',
    onUpdate: () => {
      colour?.setGrow(restoredId, grow.v);
      colour?.setRing(restoredId, grow.v);
    },
    onComplete: () => {
      colour?.setRing(null);
      d.onCounted(MAP_PLACES.filter((p) => placeStars(save, p.id) > 0).length);
      const next = d.model.places.find((p) => p.id === d.openedId);
      if (!here || !next || !d.openedId) d.onDone();
      else openRoad(d, here, next, d.openedId);
    },
  });
}

/** Lights the road, opens the next place and walks Granny to it. */
function openRoad(d: MapRevealDeps, here: MapPoint, next: MapPoint, openedId: string): void {
  d.road.show(here, next, 0);
  const light = { v: 0 };
  d.scene.tweens.add({
    targets: light,
    v: 1,
    duration: LIGHT_MS,
    onUpdate: () => d.road.light(light.v),
    onComplete: () => {
      const opened = d.places.get(openedId);
      opened?.setLook('open', 0);
      opened?.pop();
      const thickness = d.model.thickness;
      d.road.hopAlong(
        here,
        next,
        MapRoad.sideFor(d.model.wide, here, thickness),
        MapRoad.sideFor(d.model.wide, next, thickness),
        () => {
          d.onOpened(openedId);
          d.onDone();
        },
      );
    },
  });
}
